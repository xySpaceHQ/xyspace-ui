"use client";

import type { ReactNode } from "react";
import { X } from "@/icons";
import { cn } from "@/lib/utils";
import { Button } from "./button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { PiFunnelFill, PiFunnelSimple } from "react-icons/pi";
import { IconTooltip } from "./icon-tooltip";

const DEFAULT_LABELS = {
  resetAll: "Reset all",
  cancel: "Cancel",
  apply: "Apply filters",
  close: "Close filters",
  clear: "Clear filters",
};

type FilterPopoverProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** The filter fields, usually form fields owned by the caller. */
  children: ReactNode;
  onApply: () => void;
  /** Clears and applies the filters straight away. */
  onReset: () => void;
  /** Called when the panel closes without applying, to drop edits. */
  onCancel?: () => void;
  /** Shown as a badge on the trigger when above zero. */
  activeCount?: number;
  applyDisabled?: boolean;
  title?: string;
  triggerLabel?: string;
  /** Wording of the panel's buttons; any left out keep their default. */
  labels?: Partial<typeof DEFAULT_LABELS>;
  align?: "start" | "center" | "end";
  contentClassName?: string;
};

/**
 * Filter button and panel with Reset all, Cancel and Apply. The caller
 * owns the field state (e.g. a react-hook-form form) and the open state.
 */
export function FilterPopover({
  open,
  onOpenChange,
  children,
  onApply,
  onReset,
  onCancel,
  activeCount = 0,
  applyDisabled,
  title = "Filters",
  triggerLabel = "Filter",
  labels,
  align = "end",
  contentClassName,
}: FilterPopoverProps) {
  const text = { ...DEFAULT_LABELS, ...labels };
  const close = () => {
    onCancel?.();
    onOpenChange(false);
  };
  const isActive = activeCount > 0;

  return (
    <Popover
      open={open}
      onOpenChange={(next) => (next ? onOpenChange(true) : close())}
    >
      <div className="flex items-center">
        <PopoverTrigger asChild>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            className={cn(
              "rounded-14 font-medium text-btn-secondary-text",
              // Joined to the clear button into one pill
              isActive && "rounded-r-none! pr-2",
            )}
          >
            <PiFunnelSimple className="size-4 mr-1" />
            {triggerLabel}
            {isActive && (
              <span className="ml-1 flex size-4.5 items-center justify-center rounded-full bg-surface-base-01 text-[10px] font-semibold text-subtext-01 tabular-nums">
                {activeCount}
              </span>
            )}
          </Button>
        </PopoverTrigger>
        {isActive && (
          <IconTooltip tooltip={text.clear}>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              aria-label={text.clear}
              onClick={onReset}
              className="rounded-l-none! rounded-r-14! border-l border-border-01 px-2 text-icon-subtle hover:text-icon-default"
            >
              <X className="size-3.5" />
            </Button>
          </IconTooltip>
        )}
      </div>
      <PopoverContent
        align={align}
        // Date pickers open their calendar in a portal outside this panel
        onInteractOutside={(event) => {
          const target = event.target as Element | null;
          if (target?.closest?.('[data-slot="date-picker-content"]'))
            event.preventDefault();
        }}
        className={cn(
          // Match SelectContent
          "w-90 gap-0 rounded-10 p-0 bg-surface-base-01 text-subtext-01 ring-1 ring-border-01 shadow-4!",
          contentClassName,
        )}
      >
        <div className="flex items-center justify-between border-b border-border-01 p-2.5">
          <h3 className="text-sm font-semibold text-body">{title}</h3>
          <IconTooltip tooltip={text.close}>
            <Button
              variant="unstyled"
              type="button"
              aria-label={text.close}
              onClick={close}
              className="flex size-7 items-center justify-center rounded-full cursor-pointer text-icon-subtle hover:text-icon-default"
            >
              <X className="size-4" />
            </Button>
          </IconTooltip>
        </div>

        <div className="flex flex-col gap-4 p-2.5">{children}</div>

        <div className="flex items-center justify-between border-t border-border-01 px-4 py-3">
          <Button type="button" variant="ghost" size="sm" onClick={onReset}>
            {text.resetAll}
          </Button>
          <div className="flex items-center gap-2">
            <Button type="button" variant="ghost" size="sm" onClick={close}>
              {text.cancel}
            </Button>
            <Button
              type="button"
              size="sm"
              className="rounded-14"
              disabled={applyDisabled}
              onClick={onApply}
            >
              {text.apply}
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
