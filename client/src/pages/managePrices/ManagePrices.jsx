import {
  Pencil,
  Check,
  X,
  MapPin,
  Fuel,
  Bell,
  CheckCircle2,
  Loader2,
} from "lucide-react";
import { useManagePrices } from "./useManagePrices";
import { useTranslation } from "react-i18next";
import { ManagePricesSkeleton } from "./ManagePricesSkeleton";
import { usePageSeo } from "../../hooks/useSeo";

// import { Input } from "../../components/Input";
// import { Button } from "../../components/Button";

const fuelStyles = {
  "diesel 10ppm": {
    text: "text-blue-600",
    border: "border-blue-200",
    bg: "bg-blue-50",
    dot: "bg-blue-500",
  },
  "crystal diesel": {
    text: "text-amber-600",
    border: "border-amber-200",
    bg: "bg-amber-50",
    dot: "bg-amber-500",
  },
  "benzinë 95 oktan": {
    text: "text-green-600",
    border: "border-green-200",
    bg: "bg-green-50",
    dot: "bg-green-500",
  },
  "benzinë 100 oktan": {
    text: "text-orange-600",
    border: "border-orange-200",
    bg: "bg-orange-50",
    dot: "bg-orange-500",
  },
  autogaz: {
    text: "text-red-600",
    border: "border-red-200",
    bg: "bg-red-50",
    dot: "bg-red-500",
  },
};

const getFuelStyle = (fuel) => {
  const key = fuel?.toLowerCase?.() || "";

  return (
    fuelStyles[key] || {
      text: "text-gray-600",
      border: "border-gray-200",
      bg: "bg-gray-50",
      dot: "bg-gray-400",
      label: fuel,
    }
  );
};

export const ManagePrices = () => {
  usePageSeo("manage_prices", "/manage-prices", { noindex: true });
  const {
    stations,
    confirmEdit,
    isEditing,
    onChangeEditValue,
    startEdit,
    editing,
    cancelEdit,
    disableButton,
    loading,
    // changeStationPrice,
    // changeValue,
    // station,
    // submitStation,
    closeNotify,
    notify,
    openNotify,
    sendNotification,
  } = useManagePrices();
  const { t } = useTranslation("common");

  console.log(stations);

  return (
    <div className="min-h-screen container py-10">
      {/* <div className="mb-8">
        <div className="flex items-center gap-3 mb-1">
          <div className="w-8 h-8 bg-green-600 rounded-lg flex items-center justify-center">
            <Fuel size={16} className="text-white" />
          </div>
          <h1 className="text-gray-900 text-2xl font-bold tracking-tight">
            {t("manage_prices.title")}
          </h1>
        </div>
        <p className="text-gray-400 text-sm ml-11">
          {t("manage_prices.description")}
        </p>
      </div> */}
      <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <div className="w-8 h-8 bg-green-600 rounded-lg flex items-center justify-center">
              <Fuel size={16} className="text-white" />
            </div>
            <h1 className="text-gray-900 text-2xl font-bold tracking-tight">
              {t("manage_prices.title")}
            </h1>
          </div>
          <p className="text-gray-400 text-sm ml-11">
            {t("manage_prices.description")}
          </p>
        </div>

        <button
          onClick={openNotify}
          className="inline-flex items-center gap-2 rounded-xl bg-green-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-green-700"
        >
          <Bell size={16} />
          {t("manage_prices.notify.button")}
        </button>
      </div>

      {/* <div className="flex flex-col gap-3 mb-10">
        <Input
          value={station.city}
          placeholder={"City"}
          onChange={(e) => changeValue("city", e.target.value)}
        />
        <Input
          value={station.area}
          placeholder={"Area"}
          onChange={(e) => changeValue("area", e.target.value)}
        />
        <div className="grid grid-cols-2 gap-4">
          {station.station_prices.map((sp, i) => (
            <div key={i} className="flex items-center gap-2 mb-2">
              <Input
                value={sp.fuel}
                placeholder={"Fuel"}
                onChange={(e) => changeStationPrice(i, "fuel", e.target.value)}
              />
              <Input
                value={sp.price}
                placeholder={"Price"}
                onChange={(e) => changeStationPrice(i, "price", e.target.value)}
              />
            </div>
          ))}
        </div>
        <div className="flex w-full justify-center">
          <Button name={"submit station"} onClick={submitStation} />
        </div>
      </div> */}

      <div className="grid md:grid-cols-3 gap-5">
        {loading ? (
          <ManagePricesSkeleton count={3} />
        ) : (
          stations.map((station, i) => (
            <div
              key={station.id}
              className="bg-white border border-gray-100 rounded-2xl overflow-hidden shadow-sm"
            >
              <div className="flex items-center gap-3 px-5 py-4 border-b border-gray-100">
                <div className="w-9 h-9 rounded-xl bg-green-50 border border-green-100 flex items-center justify-center shrink-0">
                  <span className="text-green-600 text-sm font-bold">
                    {i + 1}
                  </span>
                </div>

                <div>
                  <h2 className="text-gray-800 font-semibold text-sm leading-tight capitalize">
                    {station.city}
                  </h2>
                  <div className="flex items-center gap-1 mt-0.5">
                    <MapPin size={11} className="text-gray-300" />
                    <span className="text-gray-400 text-xs capitalize">
                      {station.area}
                    </span>
                  </div>
                </div>
              </div>

              <div className="px-5 py-3 flex flex-col gap-2">
                {station.station_prices?.map((priceItem) => {
                  const c = getFuelStyle(priceItem.fuel);
                  const isEditingThis = isEditing(station.id, priceItem.id);

                  return (
                    <div
                      key={`${station.id}-${priceItem.id}`}
                      className={`flex items-center justify-between rounded-xl px-4 py-2.5 border transition-all duration-200 ${c.border} ${c.bg}`}
                    >
                      <div className="flex items-center gap-2.5 w-36">
                        <span
                          className={`w-2 h-2 rounded-full shrink-0 ${c.dot}`}
                        />
                        <span className="text-gray-600 text-sm font-medium capitalize">
                          {priceItem.fuel}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 flex-1 justify-center">
                        {isEditingThis ? (
                          <div className="flex items-center gap-2">
                            <input
                              autoFocus
                              type="number"
                              value={editing.value}
                              onChange={(e) =>
                                onChangeEditValue(e.target.value)
                              }
                              onKeyDown={(e) => {
                                if (e.key === "Enter") confirmEdit();
                                if (e.key === "Escape") cancelEdit();
                              }}
                              className={`w-24 text-center bg-transparent border-b-2 ${c.text} border-current text-lg font-bold outline-none`}
                            />
                            <span className="text-gray-400 text-xs">ALL/L</span>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2">
                            <span className={`text-lg font-bold ${c.text}`}>
                              {priceItem.price}
                            </span>
                            <span className="text-gray-400 text-xs">ALL/L</span>
                          </div>
                        )}
                      </div>

                      <div className="flex justify-end gap-1">
                        {isEditingThis ? (
                          <>
                            <button
                              onClick={confirmEdit}
                              disabled={disableButton}
                              className="w-7 h-7 rounded-lg bg-green-100 hover:bg-green-200 flex items-center justify-center transition-colors"
                            >
                              <Check size={13} className="text-green-700" />
                            </button>
                            <button
                              onClick={cancelEdit}
                              className="w-7 h-7 rounded-lg bg-gray-200 hover:bg-gray-200 flex items-center justify-center transition-colors"
                            >
                              <X size={13} className="text-gray-500" />
                            </button>
                          </>
                        ) : (
                          <button
                            onClick={() =>
                              startEdit(
                                station.id,
                                priceItem.id,
                                priceItem.price,
                              )
                            }
                            className="w-7 h-7 rounded-lg bg-gray-200 hover:bg-green-100 flex items-center justify-center transition-colors group"
                          >
                            <Pencil
                              size={12}
                              className="text-gray-500 group-hover:text-green-600 transition-colors"
                            />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))
        )}
      </div>
      {notify.open && (
        <div
          className="fixed inset-0 z-1100 flex items-center justify-center bg-black/40 p-4"
          onClick={closeNotify}
        >
          <div
            role="dialog"
            aria-modal="true"
            className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            {notify.status === "done" ? (
              <div className="flex flex-col items-center text-center">
                <CheckCircle2 size={44} className="mb-3 text-green-600" />
                <h2 className="text-lg font-bold text-gray-900">
                  {t("manage_prices.notify.success_title")}
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  {t("manage_prices.notify.success_text", {
                    count: notify.sent,
                  })}
                </p>
                <button
                  onClick={closeNotify}
                  className="mt-6 w-full rounded-xl bg-green-600 py-2.5 text-sm font-semibold text-white hover:bg-green-700"
                >
                  {t("manage_prices.notify.close")}
                </button>
              </div>
            ) : (
              <>
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-green-50">
                  <Bell size={20} className="text-green-600" />
                </div>
                <h2 className="text-lg font-bold text-gray-900">
                  {t("manage_prices.notify.confirm_title")}
                </h2>
                <p className="mt-1 text-sm leading-relaxed text-gray-500">
                  {t("manage_prices.notify.confirm_text")}
                </p>

                {notify.status === "error" && (
                  <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
                    {t("manage_prices.notify.error")}
                  </p>
                )}

                <div className="mt-6 flex gap-3">
                  <button
                    onClick={closeNotify}
                    disabled={notify.status === "sending"}
                    className="flex-1 rounded-xl border border-gray-200 py-2.5 text-sm font-semibold text-gray-600 hover:bg-gray-50 disabled:opacity-50"
                  >
                    {t("manage_prices.notify.cancel")}
                  </button>
                  <button
                    onClick={sendNotification}
                    disabled={notify.status === "sending"}
                    className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-green-600 py-2.5 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-70"
                  >
                    {notify.status === "sending" && (
                      <Loader2 size={16} className="animate-spin" />
                    )}
                    {notify.status === "sending"
                      ? t("manage_prices.notify.sending")
                      : t("manage_prices.notify.confirm")}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
