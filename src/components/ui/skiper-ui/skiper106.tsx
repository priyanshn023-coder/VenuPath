"use client";

// Skiper UI Skiper106, adapted with attribution: https://skiper-ui.com/v1/skiper106
import { type ComponentPropsWithoutRef, useCallback, useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";

type InputFieldProps = ComponentPropsWithoutRef<"input"> & {
  wrapperClassName?: string;
};

type SmoothInputType = "text" | "password";

type SmoothInputProps = Omit<InputFieldProps, "type"> & {
  type?: SmoothInputType;
};

type InputMetrics = {
  paddingLeft: number;
  paddingRight: number;
};

const Input = ({ className, wrapperClassName, ...props }: InputFieldProps) => {
  return (
    <div className={cn("smooth-input-shell", wrapperClassName)}>
      <input className={cn("smooth-input-control", className)} {...props} />
    </div>
  );
};

const PASSWORD_CHAR =
  typeof navigator !== "undefined" && navigator.userAgent.match(/firefox|fxios/i)
    ? "\u25CF"
    : "\u2022";

const SmoothInput = ({
  className,
  wrapperClassName,
  value,
  defaultValue,
  onChange,
  onBlur,
  onFocus,
  type = "text",
  placeholder,
  style,
  ...props
}: SmoothInputProps) => {
  const [internalValue, setInternalValue] = useState(String(defaultValue ?? ""));
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const measureRef = useRef<HTMLSpanElement>(null);
  const caretRef = useRef<HTMLDivElement>(null);
  const metricsRef = useRef<InputMetrics | null>(null);
  const frameRef = useRef<number | null>(null);
  const pendingTargetRef = useRef<HTMLInputElement | null>(null);
  const selectionCleanupRef = useRef<(() => void) | null>(null);

  const isControlled = value !== undefined;
  const inputValue = isControlled ? String(value) : internalValue;
  const activeType = type;

  const moveCaret = (x: number, opacity: number) => {
    const caret = caretRef.current;
    if (!caret) return;
    caret.style.transform = `translateX(${x}px)`;
    caret.style.opacity = String(opacity);
  };

  // Font and padding metrics only change on focus, font load, or resize, so read them
  // once there instead of calling getComputedStyle several times per keystroke.
  const readMetrics = (): InputMetrics | null => {
    const input = inputRef.current;
    const measureSpan = measureRef.current;
    if (!input || !measureSpan) return null;

    const styles = window.getComputedStyle(input);
    const isPassword = input.type === "password";

    let fontSize = styles.fontSize;
    if (
      PASSWORD_CHAR === "\u2022" &&
      isPassword &&
      !navigator.userAgent.match(/chrome|chromium|crios/i)
    ) {
      fontSize = `${parseFloat(fontSize) + 6.25}px`;
    }

    measureSpan.style.font = `${styles.fontStyle} ${styles.fontWeight} ${fontSize} ${styles.fontFamily}`;
    measureSpan.style.letterSpacing = styles.letterSpacing;
    measureSpan.style.fontFeatureSettings = styles.fontFeatureSettings;
    measureSpan.style.fontVariationSettings = styles.fontVariationSettings;

    const metrics: InputMetrics = {
      paddingLeft: parseFloat(styles.paddingLeft) || 0,
      paddingRight: parseFloat(styles.paddingRight) || 0,
    };
    metricsRef.current = metrics;
    return metrics;
  };

  const getMetrics = () => metricsRef.current ?? readMetrics();

  const measurePrefixWidth = (text: string, metrics: InputMetrics) => {
    const measureSpan = measureRef.current;
    if (!measureSpan) return null;

    measureSpan.textContent = text;
    return text.length > 0
      ? measureSpan.offsetWidth + metrics.paddingLeft
      : metrics.paddingLeft - 1;
  };

  const scrollCaretIntoView = (
    target: HTMLInputElement,
    absoluteWidth: number,
    metrics: InputMetrics,
  ) => {
    const { paddingLeft, paddingRight } = metrics;
    const maxScroll = Math.max(0, target.scrollWidth - target.clientWidth);
    const visibleRight = target.scrollLeft + target.clientWidth - paddingRight;
    const visibleLeft = target.scrollLeft + paddingLeft;

    if (absoluteWidth > visibleRight) {
      target.scrollLeft = Math.min(absoluteWidth - target.clientWidth + paddingRight, maxScroll);
      return;
    }

    if (absoluteWidth < visibleLeft) {
      target.scrollLeft = Math.max(0, absoluteWidth - paddingLeft);
    }
  };

  const updateCaretFromInput = (target: HTMLInputElement) => {
    const metrics = getMetrics();
    if (!metrics) return;

    const selectionStart = target.selectionStart ?? 0;
    const selectionEnd = target.selectionEnd ?? 0;
    const hasSelection = selectionStart !== selectionEnd;
    const caretIndex =
      selectionStart === selectionEnd
        ? selectionStart
        : target.selectionDirection === "backward"
          ? selectionStart
          : selectionEnd;
    const isPassword = target.type === "password";
    const textBeforeCaret = isPassword
      ? PASSWORD_CHAR.repeat(caretIndex)
      : target.value.slice(0, caretIndex);

    const absoluteWidth = measurePrefixWidth(textBeforeCaret, metrics);
    if (absoluteWidth === null) return;

    scrollCaretIntoView(target, absoluteWidth, metrics);

    const caretPosition = absoluteWidth - target.scrollLeft;
    const minX = metrics.paddingLeft - 1;
    const maxX = target.clientWidth - metrics.paddingRight;
    const isCaretVisible = caretPosition >= minX && caretPosition <= maxX + 1;

    moveCaret(Math.min(caretPosition, maxX), !isCaretVisible || hasSelection ? 0 : 1);
  };

  const updateCaretRef = useRef(updateCaretFromInput);
  updateCaretRef.current = updateCaretFromInput;

  // Coalesce typing, selection, scroll and resize requests into a single update per frame.
  const scheduleCaretUpdate = useCallback((target: HTMLInputElement) => {
    pendingTargetRef.current = target;
    if (frameRef.current !== null) return;
    frameRef.current = requestAnimationFrame(() => {
      frameRef.current = null;
      const pending = pendingTargetRef.current;
      pendingTargetRef.current = null;
      if (pending && document.activeElement === pending) updateCaretRef.current(pending);
    });
  }, []);

  const detachSelectionListener = () => {
    selectionCleanupRef.current?.();
    selectionCleanupRef.current = null;
  };

  // The global selection listener is only needed while this input is focused.
  const attachSelectionListener = () => {
    if (selectionCleanupRef.current) return;
    const handleSelectionChange = () => {
      const input = inputRef.current;
      if (input && document.activeElement === input) scheduleCaretUpdate(input);
    };
    document.addEventListener("selectionchange", handleSelectionChange);
    selectionCleanupRef.current = () =>
      document.removeEventListener("selectionchange", handleSelectionChange);
  };

  useEffect(() => {
    const input = inputRef.current;
    const container = containerRef.current;
    if (!input || !container) return;

    const refreshCaret = () => {
      metricsRef.current = null;
      if (document.activeElement === input) scheduleCaretUpdate(input);
    };

    document.fonts.addEventListener("loadingdone", refreshCaret);
    void document.fonts.ready.then(refreshCaret);
    input.addEventListener("scroll", refreshCaret);

    const resizeObserver =
      typeof ResizeObserver === "undefined" ? null : new ResizeObserver(refreshCaret);
    resizeObserver?.observe(container);

    refreshCaret();

    return () => {
      document.fonts.removeEventListener("loadingdone", refreshCaret);
      input.removeEventListener("scroll", refreshCaret);
      resizeObserver?.disconnect();
      detachSelectionListener();
      if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
    };
  }, [scheduleCaretUpdate]);

  useEffect(() => {
    metricsRef.current = null;
    const input = inputRef.current;
    if (input && document.activeElement === input) scheduleCaretUpdate(input);
  }, [activeType, scheduleCaretUpdate]);

  useEffect(() => {
    const input = inputRef.current;
    if (input && document.activeElement === input) scheduleCaretUpdate(input);
  }, [inputValue, scheduleCaretUpdate]);

  return (
    <div className={cn("smooth-input-shell smooth-input-shell--animated", wrapperClassName)}>
      <div ref={containerRef} className="smooth-input-track">
        <input
          {...props}
          ref={inputRef}
          type={activeType}
          placeholder={placeholder}
          className={cn("smooth-input-control", className)}
          style={style}
          value={inputValue}
          onChange={(e) => {
            if (!isControlled) setInternalValue(e.target.value);
            onChange?.(e);
            scheduleCaretUpdate(e.target);
          }}
          onFocus={(e) => {
            onFocus?.(e);
            attachSelectionListener();
            metricsRef.current = null;
            scheduleCaretUpdate(e.currentTarget);
          }}
          onBlur={(e) => {
            detachSelectionListener();
            metricsRef.current = null;
            if (caretRef.current) caretRef.current.style.opacity = "0";
            onBlur?.(e);
          }}
        />
        <span ref={measureRef} aria-hidden className="smooth-input-measure" />
        <div ref={caretRef} aria-hidden className="smooth-input-caret" />
      </div>
    </div>
  );
};

export { Input, SmoothInput };
