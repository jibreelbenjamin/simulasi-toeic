"use client";

import { useEffect, useRef, useState } from "react";
import { unlockAudio } from "@/lib/audio";
import { playSystemSound, type SystemSound } from "@/lib/sfx";

const CLOSE_MS = 120;
const FLASH_MS = 600;

/**
 * Behaviour of a modal window on Windows: it pops in with a system sound, fades out when a
 * button closes it, and a click outside it dings and makes it flash.
 */
export function useWindowsModal(sound: SystemSound) {
  const [closing, setClosing] = useState(false);
  const [flashing, setFlashing] = useState(false);
  const timers = useRef<number[]>([]);
  const played = useRef(false);

  useEffect(() => {
    // Once per pop-up, also under Strict Mode's double effects.
    if (!played.current) playSystemSound(sound);
    played.current = true;
  }, [sound]);
  useEffect(() => {
    const list = timers.current;
    return () => list.forEach((t) => window.clearTimeout(t));
  }, []);

  /** Run `action` (which closes the pop-up) after the close animation. */
  const close = (action: () => void) => {
    if (closing) return;
    unlockAudio(); // keep audio playable for actions that start it after the delay
    setClosing(true);
    timers.current.push(window.setTimeout(action, CLOSE_MS));
  };

  const onBackdropMouseDown = (e: React.MouseEvent) => {
    if (e.target !== e.currentTarget || flashing || closing) return;
    playSystemSound("ding");
    setFlashing(true);
    timers.current.push(window.setTimeout(() => setFlashing(false), FLASH_MS));
  };

  const popClass = `win-pop${closing ? " is-closing" : ""}${flashing ? " is-flashing" : ""}`;
  return { close, closing, onBackdropMouseDown, popClass };
}

/** Windows button; `accel` underlines the access-key letter like "&Next" in FoxPro. */
export function CbtButton({
  label,
  accel,
  variant,
  small,
  className = "",
  style,
  ...rest
}: {
  label: string;
  accel?: string;
  variant?: "default" | "review";
  small?: boolean;
} & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const i = accel ? label.toLowerCase().indexOf(accel.toLowerCase()) : -1;
  return (
    <button
      type="button"
      className={`cbt-btn ${variant === "default" ? "is-default" : ""} ${variant === "review" ? "is-review" : ""} ${
        small ? "is-small" : ""
      } ${className}`}
      style={style}
      {...rest}
    >
      {i >= 0 ? (
        <>
          {label.slice(0, i)}
          <u>{label[i]}</u>
          {label.slice(i + 1)}
        </>
      ) : (
        label
      )}
    </button>
  );
}

/** Blue-titled CBT dialog box, centred in the content area. */
export function CbtDialog({
  title,
  width,
  children,
  className = "",
}: {
  title?: string;
  width: number;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className="flex min-h-full items-center justify-center px-2 py-8">
      <div className={`cbt-dialog relative mr-5 mb-5 ${className}`} style={{ width }}>
        {title && <div className="cbt-dialog-title">{title}</div>}
        {children}
      </div>
    </div>
  );
}

export interface MsgButton {
  label: string;
  onClick: () => void;
  isDefault?: boolean;
}

/** Windows 11 MessageBox (title bar, icon, text, button strip). */
export function MessageBox({
  title,
  icon = "question",
  lines,
  buttons,
}: {
  title: string;
  icon?: "question" | "info" | "warning";
  lines: string[];
  buttons: MsgButton[];
}) {
  const first = useRef<HTMLButtonElement>(null);
  const modal = useWindowsModal(icon === "warning" ? "exclamation" : "background");
  useEffect(() => {
    first.current?.focus();
  }, []);
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      role="alertdialog"
      aria-label={title}
      onMouseDown={modal.onBackdropMouseDown}
    >
      <div className={`win-msg ${modal.popClass}`}>
        <div className="win-msg-title flex items-center justify-between">
          <span>{title}</span>
          <span className="text-[14px] text-[#666]" aria-hidden>
            ×
          </span>
        </div>
        <div className="flex gap-4 px-5 pb-6 pt-5">
          <span
            className={`mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[19px] font-semibold text-white ${
              icon === "warning" ? "bg-[#f2b600]" : "bg-[#1f7fd8]"
            }`}
            aria-hidden
          >
            {icon === "question" ? "?" : icon === "info" ? "i" : "!"}
          </span>
          <div className="space-y-3 pt-1 text-[12px] leading-snug">
            {lines.map((l, i) => (
              <p key={i} className="whitespace-pre-line">
                {l}
              </p>
            ))}
          </div>
        </div>
        <div className="win-msg-buttons">
          {buttons.map((b, i) => (
            <button
              key={b.label}
              ref={b.isDefault || (i === 0 && !buttons.some((x) => x.isDefault)) ? first : undefined}
              type="button"
              className={b.isDefault ? "is-default" : ""}
              onClick={() => modal.close(b.onClick)}
            >
              {b.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/** A .cbt-input box whose characters spin before they lock in. */
export function RollingBox({ shown, settled, length, readOnly, className }: {
  shown: string;
  settled: number;
  length: number;
  readOnly?: boolean;
  className: string;
}) {
  return (
    <div className={`cbt-input flex items-center ${readOnly ? "is-readonly" : ""} ${className}`} aria-busy="true">
      {Array.from({ length }, (_, i) => (
        <span key={`${i}-${i < settled}`} aria-hidden className={i < settled ? "cbt-settle-char" : "cbt-roll-char"}>
          {shown[i] ?? "0"}
        </span>
      ))}
    </div>
  );
}
