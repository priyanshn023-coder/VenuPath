import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Check } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

export type NotchOption = {
  id: string;
  label: ReactNode;
  icon?: ReactNode;
};

export type NotchItem = {
  id: string;
  label: ReactNode;
  icon?: ReactNode;
  options: NotchOption[];
  defaultValue?: string;
  value?: string;
  showValue?: boolean;
  onChange?: (optionId: string, option: NotchOption) => void;
};

export interface NotchProps {
  items: NotchItem[];
  position?: "top" | "bottom";
  align?: "start" | "center" | "end";
  onItemChange?: (itemId: string, optionId: string, option: NotchOption) => void;
  closeOnSelect?: boolean;
  showSelectedValue?: boolean;
  showDividers?: boolean;
  accentColor?: string;
  offset?: number;
  reveal?: boolean;
  className?: string;
  itemClassName?: string;
  panelClassName?: string;
}

export function Notch({
  items,
  position = "bottom",
  align = "center",
  onItemChange,
  closeOnSelect = true,
  showSelectedValue = true,
  showDividers = true,
  accentColor,
  offset = 16,
  reveal = true,
  className,
  itemClassName,
  panelClassName,
}: NotchProps) {
  const shellRef = useRef<HTMLDivElement>(null);
  const id = useId();
  const reduceMotion = useReducedMotion();
  const [openItemId, setOpenItemId] = useState<string | null>(null);
  const [selectedValues, setSelectedValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      items
        .filter((item) => item.value === undefined)
        .map((item) => [item.id, item.defaultValue ?? item.options[0]?.id ?? ""]),
    ),
  );

  useEffect(() => {
    const closeOnOutsideClick = (event: PointerEvent) => {
      if (!shellRef.current?.contains(event.target as Node)) setOpenItemId(null);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpenItemId(null);
    };
    document.addEventListener("pointerdown", closeOnOutsideClick);
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsideClick);
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, []);

  const selectedId = (item: NotchItem) => item.value ?? selectedValues[item.id];
  const alignment =
    align === "start" ? "justify-start" : align === "end" ? "justify-end" : "justify-center";

  const choose = (item: NotchItem, option: NotchOption) => {
    if (item.value === undefined) {
      setSelectedValues((current) => ({ ...current, [item.id]: option.id }));
    }
    item.onChange?.(option.id, option);
    onItemChange?.(item.id, option.id, option);
    if (closeOnSelect) setOpenItemId(null);
  };

  return (
    <div
      ref={shellRef}
      className={cn("notch-wrap", `notch-position-${position}`, alignment, className)}
      style={
        {
          "--notch-offset": `${offset}px`,
          ...(accentColor ? { "--notch-accent": accentColor } : {}),
        } as CSSProperties
      }
    >
      <motion.div
        className="notch-shell"
        role="group"
        aria-label="Display and store settings"
        initial={reveal ? { opacity: 0, y: reduceMotion ? 0 : -4 } : false}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduceMotion ? 0.01 : 0.18 }}
      >
        {items.map((item, index) => {
          const selected = item.options.find((option) => option.id === selectedId(item));
          const expanded = openItemId === item.id;
          const itemLabel = typeof item.label === "string" ? item.label : item.id;
          const selectedLabel =
            typeof selected?.label === "string" ? selected.label : selected ? "Selected" : "Choose";
          return (
            <div className="notch-group" key={item.id}>
              {index > 0 && showDividers && <span className="notch-divider" aria-hidden="true" />}
              <button
                type="button"
                className={cn("notch-trigger", itemClassName)}
                aria-controls={`${id}-${item.id}-options`}
                aria-expanded={expanded}
                aria-haspopup="listbox"
                aria-label={`${itemLabel}: ${selectedLabel}`}
                onClick={() => setOpenItemId(expanded ? null : item.id)}
              >
                {item.icon && (
                  <span className="notch-trigger-icon" aria-hidden="true">
                    {item.icon}
                  </span>
                )}
                <span className="notch-trigger-label">{item.label}</span>
                {(item.showValue ?? showSelectedValue) && selected && (
                  <span className="notch-selected-value">{selected.label}</span>
                )}
              </button>
              <AnimatePresence>
                {expanded && (
                  <motion.div
                    id={`${id}-${item.id}-options`}
                    role="listbox"
                    aria-label={typeof item.label === "string" ? item.label : item.id}
                    className={cn("notch-panel", panelClassName)}
                    initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: reduceMotion ? 0 : 4 }}
                    transition={{ duration: reduceMotion ? 0.01 : 0.16 }}
                  >
                    {item.options.map((option) => {
                      const isSelected = option.id === selectedId(item);
                      return (
                        <button
                          key={option.id}
                          type="button"
                          role="option"
                          aria-selected={isSelected}
                          className={cn("notch-option", isSelected && "selected")}
                          onClick={() => choose(item, option)}
                        >
                          {option.icon && (
                            <span className="notch-option-icon" aria-hidden="true">
                              {option.icon}
                            </span>
                          )}
                          <span>{option.label}</span>
                          {isSelected && (
                            <Check className="notch-option-check" aria-hidden="true" />
                          )}
                        </button>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </motion.div>
    </div>
  );
}
