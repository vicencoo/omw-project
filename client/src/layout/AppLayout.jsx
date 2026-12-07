import { NavLink, Outlet } from "react-router-dom";
import { Fuel, MapPin } from "lucide-react";
import { useTranslation } from "react-i18next";
import { OmwLogo } from "../components/OmwLogo";
import { useHeader } from "../components/header/useHeader";
import { LOCALE } from "../data/home/locale";

const TABS = [
  { path: "/prices", label: "nav.prices", Icon: Fuel },
  { path: "/locations", label: "nav.locations", Icon: MapPin },
];

// Layout used only inside the installed app: top bar + bottom tabs
export const AppLayout = () => {
  const { t } = useTranslation("common");
  const { selectedLocale, handleChangeLocale } = useHeader();
  const nextLocale =
    LOCALE.find((l) => l.id !== selectedLocale.id) || LOCALE[0];

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-1050 border-b border-green-100 bg-white pt-[env(safe-area-inset-top)]">
        <div className="flex h-14 items-center justify-between px-4">
          <OmwLogo className="h-8" />
          <button
            onClick={() => handleChangeLocale(nextLocale)}
            aria-label={nextLocale.label}
            className="rounded-full p-1"
          >
            <img
              src={selectedLocale.flag}
              alt={selectedLocale.label}
              width={28}
              height={28}
            />
          </button>
        </div>
      </header>

      <main className="flex-1 pb-[calc(4rem+env(safe-area-inset-bottom))]">
        <Outlet />
      </main>

      <nav className="fixed inset-x-0 bottom-0 z-1050 grid grid-cols-2 border-t border-green-100 bg-white pb-[env(safe-area-inset-bottom)]">
        {TABS.map(({ path, label, Icon }) => (
          <NavLink
            key={path}
            to={path}
            className={({ isActive }) =>
              `flex h-16 flex-col items-center justify-center gap-1 text-xs font-semibold transition-colors ${
                isActive ? "text-green-700" : "text-gray-500"
              }`
            }
          >
            {({ isActive }) => (
              <>
                <span
                  className={`flex h-8 w-14 items-center justify-center rounded-full transition-colors ${
                    isActive ? "bg-green-100" : ""
                  }`}
                >
                  <Icon size={20} />
                </span>
                {t(label)}
              </>
            )}
          </NavLink>
        ))}
      </nav>
    </div>
  );
};
