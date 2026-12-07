import { ArrowDown, ArrowUp, Share, SquarePlus } from "lucide-react";
import { useTranslation } from "react-i18next";

const IOS_BLUE = "#007AFF";

// Safari on iOS 26+: real screenshots of every step
const SAFARI_STEPS = [1, 2, 3, 4, 5];

// Older Safari and Chrome/Firefox on iPhone: icon steps
const Tile = ({ children }) => (
  <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white shadow-sm ring-2 ring-[#007AFF]/30">
    {children}
  </span>
);

const ICON_STEPS = [
  {
    key: "ios_share",
    icon: (
      <Tile>
        <Share size={26} color={IOS_BLUE} strokeWidth={2.2} />
      </Tile>
    ),
  },
  {
    key: "ios_add",
    icon: (
      <Tile>
        <SquarePlus size={26} color="#0F1A14" strokeWidth={2} />
      </Tile>
    ),
  },
  {
    key: "ios_done",
    icon: (
      <img
        src="/icons/icon-192.png"
        alt="OMW"
        className="h-14 w-14 shrink-0 rounded-2xl"
      />
    ),
  },
];

const StepNumber = ({ n }) => (
  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#13703A] text-xs font-bold text-white">
    {n}
  </span>
);

export const IosInstallGuide = ({ type, onClose }) => {
  const { t } = useTranslation("install");
  const toolbarOnTop = type === "ios-other"; // Chrome on iPhone: Share is top right

  return (
    <div
      className={`fixed inset-0 z-2100 flex bg-black/40 p-3 ${toolbarOnTop ? "items-end" : "items-start"}`}
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="omw-ios-title"
        className="relative max-h-[82vh] w-full overflow-y-auto rounded-3xl bg-white p-5 text-[#0F1A14]"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          aria-label={t("close")}
          className="absolute top-2.5 right-3 p-1.5 text-2xl leading-none text-[#4A5C51]"
        >
          ×
        </button>

        <h2
          id="omw-ios-title"
          className="mb-4 pr-7 text-lg font-bold leading-tight"
        >
          {t("title")}
        </h2>

        {type === "ios-safari" ? (
          <ol className="flex flex-col gap-5">
            {SAFARI_STEPS.map((n) => (
              <li key={n}>
                <div className="mb-2 flex items-center gap-2 text-sm font-medium">
                  <StepNumber n={n} />
                  {t(`ios_step_${n}`)}
                </div>
                <img
                  src={`/images/install/step-${n}.webp`}
                  alt=""
                  loading="lazy"
                  className="w-full rounded-2xl border border-slate-200"
                />
              </li>
            ))}
          </ol>
        ) : (
          <ol className="flex flex-col gap-3">
            {ICON_STEPS.map(({ key, icon }, i) => (
              <li key={key} className="flex items-center gap-3">
                <StepNumber n={i + 1} />
                {icon}
                <span className="text-sm leading-snug">{t(key)}</span>
              </li>
            ))}
          </ol>
        )}
      </div>

      {/* Points at the browser bar where the first button is */}
      <span
        className={`pointer-events-none fixed flex h-12 w-12 animate-bounce items-center justify-center rounded-full bg-[#007AFF] text-white shadow-lg ${
          toolbarOnTop ? "top-3 right-4" : "bottom-4 left-[22%] -translate-x-1/2"
        }`}
      >
        {toolbarOnTop ? <ArrowUp size={26} /> : <ArrowDown size={26} />}
      </span>
    </div>
  );
};
