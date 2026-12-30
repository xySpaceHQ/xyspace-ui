"use client";

import { Checkbox as CheckboxPrimitive } from "@base-ui/react/checkbox";
import { Check, Minus } from "@/icons";
import { cn } from "@/lib/utils";

function Checkbox({ className, ...props }: CheckboxPrimitive.Root.Props) {
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={cn(
        "peer bg-surface-base-00 border-border-02 flex size-4 shrink-0 items-center justify-center rounded-4 border outline-none",
        "focus-visible:border-highlight-grey-50 focus-visible:ring-highlight-grey-50 focus-visible:ring-3",
        "data-checked:border-spot-01 data-checked:bg-spot-01 data-checked:text-surface-alt-01",
        "data-indeterminate:border-spot-01 data-indeterminate:bg-spot-01 data-indeterminate:text-surface-alt-01",
        "disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator
        data-slot="checkbox-indicator"
        className="flex items-center justify-center"
      >
        <Check className="size-3 in-data-indeterminate:hidden" />
        <Minus className="hidden size-3 in-data-indeterminate:block!" />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );
}

export { Checkbox };
