import { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronDown, MapPin } from "lucide-react";
import { storeDirectory, type StoreDirectoryEntry, type StoreInfo } from "@/data/store-layout";

type StoreHoursStatus = {
  isOpen: boolean;
  label: string;
  detail: string;
};

function toMinutes(time: string) {
  const match = time.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!match) return null;

  const hour = Number(match[1]) % 12;
  const minute = Number(match[2]);
  return hour * 60 + minute + (match[3]?.toUpperCase() === "PM" ? 720 : 0);
}

function getStoreHoursStatus(store: StoreDirectoryEntry, now: Date): StoreHoursStatus {
  const [opensAt, closesAt] = store.hours.split("–").map((time) => time.trim());
  const openMinutes = opensAt ? toMinutes(opensAt) : null;
  const closeMinutes = closesAt ? toMinutes(closesAt) : null;

  if (openMinutes === null || closeMinutes === null) {
    return { isOpen: false, label: "Hours unavailable", detail: store.hours };
  }

  const localTimeParts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const localHour = Number(localTimeParts.find((part) => part.type === "hour")?.value);
  const localMinute = Number(localTimeParts.find((part) => part.type === "minute")?.value);
  const currentMinutes = localHour * 60 + localMinute;
  const isOpen =
    openMinutes < closeMinutes
      ? currentMinutes >= openMinutes && currentMinutes < closeMinutes
      : currentMinutes >= openMinutes || currentMinutes < closeMinutes;

  return {
    isOpen,
    label: isOpen ? "Open now" : "Closed now",
    detail: isOpen ? `Closes at ${closesAt}` : `Opens at ${opensAt}`,
  };
}

export function StoreDirectory({
  currentStore,
}: {
  currentStore: Pick<StoreInfo, "id" | "name" | "address" | "hours">;
}) {
  const [open, setOpen] = useState(false);
  const [now, setNow] = useState(() => new Date());
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();
  const reduceMotion = useReducedMotion();
  const directoryStores = storeDirectory.some((store) => store.id === currentStore.id)
    ? storeDirectory.map((store) =>
        store.id === currentStore.id ? { ...store, ...currentStore } : store,
      )
    : [currentStore, ...storeDirectory];

  useEffect(() => {
    if (!open) return;

    const closeOnOutsidePointer = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      triggerRef.current?.focus();
    };
    const refreshTime = () => setNow(new Date());

    document.addEventListener("pointerdown", closeOnOutsidePointer);
    window.addEventListener("keydown", closeOnEscape);
    const timer = window.setInterval(refreshTime, 60_000);

    return () => {
      document.removeEventListener("pointerdown", closeOnOutsidePointer);
      window.removeEventListener("keydown", closeOnEscape);
      window.clearInterval(timer);
    };
  }, [open]);

  return (
    <div className="header-store header-store-directory" ref={rootRef}>
      <MapPin size={20} className="text-primary" aria-hidden="true" />
      <button
        ref={triggerRef}
        type="button"
        className="store-directory-trigger"
        aria-label={`Store directory. Current location: ${currentStore.name}. Show stores and status`}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => {
          setNow(new Date());
          setOpen((current) => !current);
        }}
      >
        <span className="store-directory-copy">
          <span className="store-directory-name">{currentStore.name}</span>
          <span className="store-directory-address">{currentStore.address}</span>
        </span>
        <motion.span
          className="store-directory-chevron"
          aria-hidden="true"
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ duration: reduceMotion ? 0.01 : 0.18, ease: "easeOut" }}
        >
          <ChevronDown size={14} />
        </motion.span>
      </button>
      <AnimatePresence>
        {open && (
          <motion.section
            id={panelId}
            className="store-directory-panel"
            aria-label="DMart stores in Indore"
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -5, scale: 0.985 }}
            transition={{ duration: reduceMotion ? 0.01 : 0.18, ease: "easeOut" }}
          >
            <div className="store-directory-heading">
              <div>
                <h2>DMart stores</h2>
                <p>{directoryStores.length} configured locations in Indore</p>
              </div>
              <span className="store-directory-hours-label">Hours-based status</span>
            </div>
            <ul className="store-directory-list">
              {directoryStores.map((store) => {
                const status = getStoreHoursStatus(store, now);
                const isCurrentStore = store.id === currentStore.id;

                return (
                  <li
                    className={`store-directory-item${isCurrentStore ? " is-current" : ""}`}
                    key={store.id}
                  >
                    <span className="store-directory-icon" aria-hidden="true">
                      <MapPin size={16} />
                    </span>
                    <span className="store-directory-item-copy">
                      <span className="store-directory-item-name">{store.name}</span>
                      <span className="store-directory-item-address">{store.address}</span>
                      {isCurrentStore && (
                        <span className="store-directory-current">Current store</span>
                      )}
                    </span>
                    <span className="store-directory-status-copy">
                      <span
                        className={`store-directory-status${status.isOpen ? " is-open" : " is-closed"}`}
                      >
                        <span aria-hidden="true" /> {status.label}
                      </span>
                      <span className="store-directory-status-detail">{status.detail}</span>
                    </span>
                  </li>
                );
              })}
            </ul>
            <p className="store-directory-footnote">
              Status is calculated from the configured sample hours, not a live store feed.
            </p>
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  );
}
