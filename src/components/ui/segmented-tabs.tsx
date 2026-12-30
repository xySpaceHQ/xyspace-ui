"use client";

import type { ComponentType, ReactNode } from "react";
import { Button } from "./button";
import { cn } from "@/lib/utils";
import { useTabIndicator } from "@/hooks/use-tab-indicator";

export type SegmentedTab<T extends string> = {
  value: T;
  label: string;
  icon?: ComponentType<{ className?: string }>;
  active?: boolean;
  /** Shown after the label, e.g. a "-20%" pill. */
  badge?: ReactNode;
};

type SegmentedTabsProps<T extends string> = {
  tabs: readonly SegmentedTab<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
  className?: string;
  /** Styles the sliding pill behind the current tab. */
  indicatorClassName?: string;
  tabClassName?: string;
  /** Shown when hovering a tab that isn't `active`. */
  inactiveTitle?: string;
};

function SegmentedTabs<T extends string>({
  tabs,
  value,
  onChange,
  ariaLabel,
  className,
  indicatorClassName,
  tabClassName,
  inactiveTitle = "Coming soon",
}: SegmentedTabsProps<T>) {
  const { indicatorStyle, registerTab } = useTabIndicator(value);

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={cn(
        "bg-surface-level-02 relative flex items-center gap-1 rounded-10 p-1",
        className,
      )}
    >
      <span
        aria-hidden
        className={cn(
          "bg-surface-base-01 border-border-02 absolute top-1 bottom-1 rounded-10 border transition-[left,width] duration-300 ease-out",
          indicatorClassName,
        )}
        style={indicatorStyle}
      />
      {tabs.map(({ value: tabValue, label, icon: Icon, active = true, badge }) => (
        <Button
          variant="ghost"
          size="sm"
          key={tabValue}
          ref={registerTab(tabValue)}
          type="button"
          role="tab"
          aria-selected={value === tabValue}
          disabled={!active}
          onClick={() => onChange(tabValue)}
          title={active ? undefined : inactiveTitle}
          className={cn(
            "relative z-10 flex flex-1 items-center justify-center gap-1.5 rounded-4 px-3 py-1.5 text-xs font-medium transition-colors hover:bg-transparent",
            // Softer than the button's own dark ring, which reads as a black box
            "focus-visible:ring-border-02 focus-visible:ring-2",
            tabClassName,
            value === tabValue && "text-body",
          )}
        >
          {Icon && <Icon className="size-4" />}
          <span>{label}</span>
          {badge}
        </Button>
      ))}
    </div>
  );
}

export { SegmentedTabs };
