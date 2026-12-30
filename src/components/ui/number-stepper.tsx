"use client";

import { Minus, Plus } from "@/icons";
import { cn } from "@/lib/utils";
import { Button } from "./button";
import { IconTooltip } from "./icon-tooltip";

type NumberStepperProps = {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  /** Shown after the value, e.g. "m". */
  unit?: string;
  ariaLabel: string;
  decreaseLabel?: string;
  increaseLabel?: string;
  className?: string;
};

/** A compact − value + control for small numeric settings. */
function NumberStepper({
  value,
  onChange,
  min = -Infinity,
  max = Infinity,
  step = 1,
  unit = "",
  ariaLabel,
  decreaseLabel = "Decrease",
  increaseLabel = "Increase",
  className,
}: NumberStepperProps) {
  const change = (next: number) => 
    onChange(Math.min(max, Math.max(min, next)));

  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className={cn(
        "bg-surface-level-01 flex h-8 items-center rounded-full px-0.5",
        className,
      )}
    >
      <IconTooltip tooltip={decreaseLabel} side="top">
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label={decreaseLabel}
          className="size-6 rounded-full"
          disabled={value <= min}
          onClick={() => change(value - step)}
        >
          <Minus className="size-3.5" />
        </Button>
      </IconTooltip>
      <span className="text-body min-w-8 text-center text-xs font-medium tabular-nums">
        {value}
        {unit}
      </span>
      <IconTooltip tooltip={increaseLabel} side="top">
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label={increaseLabel}
          className="size-6 rounded-full"
          disabled={value >= max}
          onClick={() => change(value + step)}
        >
          <Plus className="size-3.5" />
        </Button>
      </IconTooltip>
    </div>
  );
}

export { NumberStepper };
