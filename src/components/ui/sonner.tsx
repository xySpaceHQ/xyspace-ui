"use client";

import {
  PiCheckCircleFill,
  PiCircleNotch,
  PiInfoFill,
  PiWarningCircleFill,
  PiXCircleFill,
} from "react-icons/pi";
import { Toaster as Sonner, type ToasterProps } from "sonner";

const ICON = "size-5";
// A tint of the toast's own text colour, so the action reads on the inverse surface in every theme
const TINT = "bg-[color-mix(in_srgb,currentColor_10%,transparent)]";
const TINT_HOVER =
  "hover:bg-[color-mix(in_srgb,currentColor_16%,transparent)]";

/**
 * The snackbar (Figma "Snackbar"): an inverse pill with the message, a status icon in its colour
 * (green success, red error, yellow warning, blue info) and an optional action such as Undo. Fire toasts with `toast` from "sonner"; pass `theme` to follow the
 * app's theme.
 */
const Toaster = ({ ...props }: ToasterProps) => {
  return (
    <Sonner
      className="toaster group"
      icons={{
        // Mid tones of the palette: they hold up on the white (dark theme) and black (light theme) pill
        success: (
          <PiCheckCircleFill className={`${ICON} text-[var(--green-500)]`} />
        ),
        error: <PiXCircleFill className={`${ICON} text-[var(--red-500)]`} />,
        warning: (
          <PiWarningCircleFill
            className={`${ICON} text-[var(--yellow-500)]`}
          />
        ),
        info: <PiInfoFill className={`${ICON} text-[var(--blue-400)]`} />,
        loading: <PiCircleNotch className={`${ICON} animate-spin`} />,
      }}
      toastOptions={{
        unstyled: true,
        classNames: {
          toast:
            "bg-surface-inverse text-btn-primary-text shadow-4 flex w-(--width) items-center gap-2 rounded-14 px-3 py-2.5 text-[13px]",
          icon: "flex shrink-0 items-center",
          content: "flex min-w-0 flex-1 flex-col gap-0.5",
          title: "leading-5 font-medium",
          description: "text-xs opacity-70",
          actionButton: `${TINT} ${TINT_HOVER} shrink-0 cursor-pointer rounded-8 px-2 py-1 text-xs font-medium transition-colors`,
          cancelButton: `${TINT_HOVER} shrink-0 cursor-pointer rounded-8 px-2 py-1 text-xs font-medium opacity-70 transition-colors`,
        },
      }}
      {...props}
    />
  );
};

export { Toaster };
