import { Download, Share } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useInstallApp } from "./useInstallApp.jsx";

export const InstallAppButton = () => {
  const { t } = useTranslation("install");
  const { install, helpOpen, helpType, closeHelp } = useInstallApp();

  return (
    <>
      <button
        onClick={install}
        className="flex items-center gap-1.5 rounded-full bg-[#13703A] px-3 py-1.5 text-xs font-semibold whitespace-nowrap text-white hover:bg-[#0D5A2D]"
      >
        <Download size={15} />
        {t("button")}
      </button>

      {helpOpen && (
        <div
          className="fixed inset-0 z-2100 flex items-end bg-black/25 sm:items-center sm:justify-center sm:bg-black/45 sm:p-4"
          onClick={closeHelp}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="omw-install-title"
            className="relative w-full rounded-t-3xl bg-white px-5 pt-6 pb-7 text-[#0F1A14] sm:max-w-md sm:rounded-3xl sm:p-7"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={closeHelp}
              aria-label={t("close")}
              className="absolute top-2.5 right-3 p-1.5 text-2xl leading-none text-[#4A5C51] hover:text-red-700"
            >
              ×
            </button>

            <div className="mb-4 flex items-center gap-3 pr-7">
              <img
                src="/icons/icon-192.png"
                alt=""
                className="h-12 w-12 rounded-xl"
              />
              <div>
                <h2
                  id="omw-install-title"
                  className="text-lg font-bold leading-tight"
                >
                  {t("title")}
                </h2>
                <p className="text-sm text-[#4A5C51]">{t("text")}</p>
              </div>
            </div>

            {helpType === "ios" ? (
              <ol className="mb-5 flex flex-col gap-2 text-sm">
                <li className="flex items-center gap-2 rounded-xl bg-green-50 p-3">
                  <span className="font-bold text-[#13703A]">1.</span>
                  {t("ios_step_1")}
                  <Share size={16} className="text-[#13703A]" />
                </li>
                <li className="flex items-center gap-2 rounded-xl bg-green-50 p-3">
                  <span className="font-bold text-[#13703A]">2.</span>
                  {t("ios_step_2")}
                </li>
                <li className="flex items-center gap-2 rounded-xl bg-green-50 p-3">
                  <span className="font-bold text-[#13703A]">3.</span>
                  {t("ios_step_3")}
                </li>
              </ol>
            ) : (
              <p className="mb-5 rounded-xl bg-green-50 p-3 text-sm leading-relaxed">
                {t(helpType === "inapp" ? "inapp_text" : "other_text")}
              </p>
            )}

            <button
              onClick={closeHelp}
              className="w-full rounded-full bg-[#13703A] px-4 py-3 text-[15px] font-semibold text-white hover:bg-[#0D5A2D]"
            >
              {t("got_it")}
            </button>
          </div>
        </div>
      )}
    </>
  );
};
