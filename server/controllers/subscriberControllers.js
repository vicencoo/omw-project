const crypto = require("crypto");
const { Op } = require("sequelize");
const nodemailer = require("nodemailer");
const Subscriber = require("../models/Subscriber");

const { Resolver } = require("dns").promises;

// Ask public DNS servers directly, so the check doesn't depend on the computer's DNS settings
const resolver = new Resolver();
resolver.setServers(["1.1.1.1", "8.8.8.8"]);

const MIN_FILL_TIME_MS = 1000; // faster than this = bot
const MAX_PER_IP_PER_HOUR = 5;

// Notifications
const TEST_MODE = false; // true = send only to TEST_EMAIL, false = send to all active subscribers
const TEST_EMAIL = "vicencollanaj2004@gmail.com";
const SEND_DELAY_MS = 300; // pause between emails so Gmail doesn't flag the account
const PRICES_URL = "https://www.omw.al/prices";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD,
  },
});

const DISPOSABLE_DOMAINS = new Set([
  "mailinator.com",
  "10minutemail.com",
  "guerrillamail.com",
  "tempmail.com",
  "temp-mail.org",
  "yopmail.com",
  "trashmail.com",
  "getnada.com",
  "sharklasers.com",
  "maildrop.cc",
  "dispostable.com",
  "throwawaymail.com",
  "fakeinbox.com",
  "mintemail.com",
  "emailondeck.com",
]);

const sha256 = (value) =>
  crypto.createHash("sha256").update(value).digest("hex");

const isEmail = (value) =>
  /^[^\s@]{1,64}@[^\s@]+\.[^\s@]{2,}$/.test(value) && value.length <= 254;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Signed token for the unsubscribe link, so nobody can unsubscribe other people
const unsubscribeToken = (id) =>
  crypto
    .createHmac("sha256", process.env.JWT_SECRET)
    .update(String(id))
    .digest("hex");

const domainReceivesEmail = async (domain) => {
  try {
    const records = await Promise.race([
      resolver.resolveMx(domain),
      new Promise((_, reject) =>
        setTimeout(() => reject(new Error("timeout")), 3000),
      ),
    ]);
    return records.length > 0;
  } catch (err) {
    // Only a clear "domain doesn't exist / no mail server" answer is rejected
    return !["ENOTFOUND", "ENODATA"].includes(err.code);
  }
};

const todayInAlbanian = () =>
  new Date().toLocaleDateString("sq-AL", {
    timeZone: "Europe/Tirane",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

// Shared email design (tables + inline styles, so it looks right in Gmail, Outlook and phones)
const emailLayout = ({
  preheader,
  label,
  title,
  paragraphs,
  buttonText,
  unsubscribeUrl,
  spamBox = false,
}) => `<!DOCTYPE html>
<html lang="sq">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title} – OMW</title>
</head>
<body style="margin:0;padding:0;background:#f2f7f3;font-family:Arial,Helvetica,sans-serif;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;">${preheader}</div>

  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f2f7f3;padding:32px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:18px;overflow:hidden;">

          <!-- Header -->
          <tr>
            <td style="background:#13703a;padding:28px 32px;">
              <div style="font-size:28px;font-weight:800;color:#ffffff;letter-spacing:1px;">OMW</div>
              <div style="font-size:12px;color:#c9ecd4;letter-spacing:2px;text-transform:uppercase;margin-top:2px;">On My Way</div>
            </td>
          </tr>

          ${
            spamBox
              ? `<!-- Spam tip (welcome email) -->
          <tr>
            <td style="padding:24px 32px 0;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#fff7e0;border:1px solid #f3d27a;border-radius:12px;">
                <tr>
                  <td style="padding:16px 18px;">
                    <div style="font-size:15px;font-weight:700;color:#7a4b00;margin-bottom:6px;">📩 Ky email ju erdhi te Spam?</div>
                    <div style="font-size:14px;line-height:1.6;color:#7a4b00;">
                      Shtypni <strong>"Nuk është spam"</strong> dhe shtoni <strong>${process.env.EMAIL_USER}</strong> në kontaktet tuaja. Kështu njoftimet për çmimet do t'ju vijnë direkt në Inbox.
                    </div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>`
              : ""
          }

          <!-- Message -->
          <tr>
            <td style="padding:36px 32px 8px;">
              <div style="font-size:12px;color:#c17d2e;letter-spacing:2px;text-transform:uppercase;font-weight:700;">${label}</div>
              <h1 style="margin:10px 0 16px;font-size:26px;line-height:1.25;color:#0f1a14;">${title}</h1>
              ${paragraphs
                .map(
                  (p) =>
                    `<p style="margin:0 0 14px;font-size:15px;line-height:1.7;color:#4a5c51;">${p}</p>`,
                )
                .join("")}
              ${
                spamBox
                  ? ""
                  : `<p style="margin:4px 0 0;font-size:13px;line-height:1.6;color:#6b7c71;">
                Nëse ky email ju erdhi te Spam, shtypni "Nuk është spam" dhe shtoni ${process.env.EMAIL_USER} në kontaktet tuaja, që njoftimet t'ju vijnë në Inbox.
              </p>`
              }
            </td>
          </tr>

          <!-- Button -->
          <tr>
            <td align="center" style="padding:30px 32px 12px;">
              <a href="${PRICES_URL}" target="_blank"
                 style="display:inline-block;background:#13703a;color:#ffffff;text-decoration:none;font-size:16px;font-weight:700;padding:15px 34px;border-radius:999px;">
                ${buttonText}
              </a>
            </td>
          </tr>

          <tr>
            <td style="padding:8px 32px 34px;">
              <p style="margin:0;font-size:14px;line-height:1.6;color:#4a5c51;text-align:center;">
                Ju presim në stacionet OMW, të hapura 24/7. Udhëtim të mbarë!
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background:#f7faf8;padding:22px 32px;border-top:1px solid #e6efe9;">
              <p style="margin:0 0 6px;font-size:12px;line-height:1.6;color:#6b7c71;text-align:center;">
                Këtë email e merrni sepse u regjistruat për njoftimet e çmimeve në omw.al.
              </p>
              <p style="margin:0;font-size:12px;line-height:1.6;color:#6b7c71;text-align:center;">
                <a href="${unsubscribeUrl}" target="_blank" style="color:#6b7c71;text-decoration:underline;">Çregjistrohu nga njoftimet</a>
                &nbsp;·&nbsp; © OMW – On My Way
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

// Price-change notification
const buildEmail = ({ date, unsubscribeUrl }) => ({
  subject: `Çmimet e karburantit u përditësuan – ${date}`,
  html: emailLayout({
    preheader:
      "Çmimet e karburantit në stacionet OMW sapo u përditësuan. Shikoni çmimet e reja.",
    label: date,
    title: "Çmimet e karburantit u përditësuan",
    paragraphs: [
      "Përshëndetje! Ju njoftojmë që çmimet e karburantit në stacionet OMW sapo ndryshuan.",
      "Shikoni çmimet e reja të naftës, benzinës dhe gazit për çdo stacion dhe gjeni stacionin OMW më të afërt.",
    ],
    buttonText: "Shiko çmimet e reja",
    unsubscribeUrl,
    spamBox: true,
  }),
  text: [
    `Çmimet e karburantit u përditësuan – ${date}`,
    "",
    "Përshëndetje! Ju njoftojmë që çmimet e karburantit në stacionet OMW sapo ndryshuan.",
    "",
    `Shiko çmimet e reja: ${PRICES_URL}`,
    "",
    `Çregjistrohu nga njoftimet: ${unsubscribeUrl}`,
  ].join("\n"),
});

// Welcome email, sent right after signing up
const buildWelcomeEmail = ({ unsubscribeUrl }) => ({
  subject: "Mirë se vini te njoftimet e çmimeve OMW",
  html: emailLayout({
    preheader:
      "Faleminderit që u regjistruat! Do t'ju njoftojmë sa herë ndryshojnë çmimet e karburantit.",
    label: "Mirë se vini",
    title: "Faleminderit që u regjistruat!",
    paragraphs: [
      "Përshëndetje! Tani jeni pjesë e njoftimeve të çmimeve OMW.",
      "Sa herë që ndryshojnë çmimet e naftës, benzinës ose gazit në stacionet tona, do t'ju dërgojmë një email që të jeni gjithmonë të informuar.",
      "Ndërkohë, çmimet e sotme për çdo stacion i gjeni gjithmonë në faqen tonë.",
    ],
    buttonText: "Shiko çmimet e sotme",
    unsubscribeUrl,
    spamBox: true,
  }),
  text: [
    "Faleminderit që u regjistruat!",
    "",
    "Përshëndetje! Sa herë që ndryshojnë çmimet e karburantit në stacionet OMW, do t'ju dërgojmë një email.",
    "",
    `Shiko çmimet e sotme: ${PRICES_URL}`,
    "",
    `Çregjistrohu nga njoftimet: ${unsubscribeUrl}`,
  ].join("\n"),
});

const getBaseUrl = (req) =>
  process.env.SERVER_URL ||
  `${req.headers["x-forwarded-proto"] || req.protocol}://${req.get("host")}`;

const unsubscribeUrlFor = (req, id) =>
  `${getBaseUrl(req)}/unsubscribe?id=${id}&token=${unsubscribeToken(id)}`;

const sendEmail = (to, { subject, html, text }, unsubscribeUrl) =>
  transporter.sendMail({
    from: `"OMW" <${process.env.EMAIL_USER}>`,
    to,
    subject,
    html,
    text,
    headers: { "List-Unsubscribe": `<${unsubscribeUrl}>` },
  });

// Simple page shown after clicking "unsubscribe"
const resultPage = (title, message) => `<!DOCTYPE html>
<html lang="sq"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title} – OMW</title></head>
<body style="margin:0;font-family:Arial,Helvetica,sans-serif;background:#f2f7f3;color:#0f1a14;display:flex;min-height:100vh;align-items:center;justify-content:center;padding:24px;box-sizing:border-box;">
<div style="max-width:420px;background:#fff;border-radius:18px;padding:36px 28px;text-align:center;">
<div style="font-size:26px;font-weight:800;color:#13703a;margin-bottom:18px;">OMW</div>
<h1 style="font-size:22px;margin:0 0 12px;">${title}</h1>
<p style="color:#4a5c51;line-height:1.6;margin:0 0 24px;">${message}</p>
<a href="${PRICES_URL}" style="display:inline-block;background:#13703a;color:#fff;padding:12px 24px;border-radius:999px;text-decoration:none;font-weight:700;">Shiko çmimet e sotme</a>
</div></body></html>`;

exports.subscribe = async (req, res) => {
  try {
    const { email: rawEmail, website, elapsed, source, page } = req.body || {};

    const ip = (
      req.headers["x-forwarded-for"] ||
      req.socket.remoteAddress ||
      ""
    )
      .split(",")[0]
      .trim();
    const ipHash = sha256(ip + process.env.SUPABASE_DB_URL); // secret salt, the IP itself is never stored

    // 1. Honeypot: pretend success, save nothing
    if (website) return res.json({ ok: true });

    // 2. Too fast to be a person
    if (!Number.isFinite(elapsed) || elapsed < MIN_FILL_TIME_MS) {
      return res.json({ ok: true });
    }

    // 3. Rate limit per IP
    const recent = await Subscriber.count({
      where: {
        ip_hash: ipHash,
        created_at: { [Op.gte]: new Date(Date.now() - 60 * 60 * 1000) },
      },
    });
    if (recent >= MAX_PER_IP_PER_HOUR) {
      return res.status(429).json({ ok: false, code: "too_many" });
    }

    // 4. Email checks
    const email = String(rawEmail || "")
      .trim()
      .toLowerCase();
    if (!isEmail(email)) {
      return res.status(400).json({ ok: false, code: "invalid_email" });
    }

    const domain = email.split("@")[1];
    if (
      DISPOSABLE_DOMAINS.has(domain) ||
      !(await domainReceivesEmail(domain))
    ) {
      return res.status(400).json({ ok: false, code: "fake_email" });
    }

    // 5. Save (an email already in the list is left as it is, same reply either way)
    const [subscriber, created] = await Subscriber.findOrCreate({
      where: { email },
      defaults: {
        consent: true,
        source: String(source || "popup").slice(0, 50),
        page: String(page || "").slice(0, 200),
        ip_hash: ipHash,
      },
    });

    // 6. Welcome email, only for a new subscriber (a failed email doesn't undo the signup)
    if (created) {
      const unsubscribeUrl = unsubscribeUrlFor(req, subscriber.id);
      try {
        await sendEmail(
          email,
          buildWelcomeEmail({ unsubscribeUrl }),
          unsubscribeUrl,
        );
      } catch (err) {
        console.error(`Welcome email to ${email} failed:`, err.message);
      }
    }

    return res.json({ ok: true });
  } catch (err) {
    // Same email sent twice at the same moment: already subscribed, no error for the user
    if (err.name === "SequelizeUniqueConstraintError")
      return res.json({ ok: true });

    console.error("Subscribe error:", err);
    return res.status(500).json({ ok: false, code: "generic" });
  }
};

// Tells every active subscriber that the prices have changed (admin only)
exports.sendNotification = async (req, res) => {
  try {
    const recipients = TEST_MODE
      ? [{ id: "test", email: TEST_EMAIL }]
      : await Subscriber.findAll({
          where: { status: "active" },
          attributes: ["id", "email"],
        });

    const date = todayInAlbanian();
    let sent = 0;
    let failed = 0;

    for (const { id, email } of recipients) {
      const unsubscribeUrl = unsubscribeUrlFor(req, id);

      try {
        await sendEmail(
          email,
          buildEmail({ date, unsubscribeUrl }),
          unsubscribeUrl,
        );
        sent++;
      } catch (err) {
        failed++;
        console.error(`Notification to ${email} failed:`, err.message);
      }

      await sleep(SEND_DELAY_MS);
    }

    return res.json({
      message: "Notification sent",
      testMode: TEST_MODE,
      total: recipients.length,
      sent,
      failed,
    });
  } catch (err) {
    console.error("Send notification error:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
};

// Unsubscribe link from the email
exports.unsubscribe = async (req, res) => {
  const { id = "", token = "" } = req.query;
  const expected = unsubscribeToken(id);

  const valid =
    /^[a-f0-9]{64}$/.test(token) &&
    crypto.timingSafeEqual(Buffer.from(token), Buffer.from(expected));

  if (!valid) {
    return res
      .status(400)
      .send(
        resultPage(
          "Linku nuk është i vlefshëm",
          "Ky link çregjistrimi nuk është i saktë.",
        ),
      );
  }

  try {
    if (id !== "test") {
      await Subscriber.update({ status: "unsubscribed" }, { where: { id } });
    }
    return res.send(
      resultPage(
        "U çregjistruat me sukses",
        "Nuk do të merrni më njoftime me email për çmimet. Çmimet e sotme i gjeni gjithmonë në omw.al.",
      ),
    );
  } catch (err) {
    console.error("Unsubscribe error:", err);
    return res
      .status(500)
      .send(resultPage("Diçka nuk shkoi", "Provoni përsëri më vonë."));
  }
};
