"use client";

import * as React from "react";
import {
  format as formatDate,
  startOfMonth,
  startOfYear,
  subDays,
  subMonths,
  endOfMonth,
} from "date-fns";
import { CalendarIcon } from "lucide-react";
import type { DateRange, PropsBase } from "react-day-picker";

import { cn } from "@/lib/utils";
import { Button } from "./button";
import { Calendar } from "./calendar";
import { Popover, PopoverContent, PopoverTrigger } from "./base-popover";

/** Calendar options passed through to the underlying `Calendar`. */
type DatePickerCalendarProps = Omit<PropsBase, "mode" | "required">;

type DatePickerBaseProps = {
  /** date-fns format string used for the trigger label. */
  format?: string;
  placeholder?: React.ReactNode;
  disabled?: boolean;
  id?: string;
  /** Icon shown at the start of the trigger. Pass `null` to hide it. */
  icon?: React.ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  align?: "start" | "center" | "end";
  className?: string;
  contentClassName?: string;
  calendarProps?: DatePickerCalendarProps;
  "aria-label"?: string;
};

const triggerClassName =
  "w-full justify-start px-2.5 font-normal data-[empty=true]:text-subtext-01";

const contentClassName =
  "w-auto gap-0 overflow-hidden rounded-10 bg-surface-base-02 p-0 shadow-4 ring-border-01";

function useControllable<T>(
  value: T | undefined,
  defaultValue: T | undefined,
  onChange?: (value: T) => void,
) {
  const [internal, setInternal] = React.useState(defaultValue);
  const isControlled = value !== undefined;
  const current = isControlled ? value : internal;
  const setValue = React.useCallback(
    (next: T) => {
      // Always mirror the latest value so a parent that clears a controlled
      // value back to `undefined` doesn't resurface a stale internal one.
      setInternal(next);
      onChange?.(next);
    },
    [onChange],
  );
  return [current, setValue] as const;
}

function DatePickerShell({
  id,
  label,
  empty,
  icon,
  disabled,
  open,
  onOpenChange,
  align = "start",
  className,
  contentClassName: contentClassNameProp,
  "aria-label": ariaLabel,
  children,
}: Omit<DatePickerBaseProps, "format" | "placeholder" | "calendarProps"> & {
  label: React.ReactNode;
  empty: boolean;
  children: React.ReactNode;
}) {
  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <PopoverTrigger
        disabled={disabled}
        render={
          <Button
            id={id}
            variant="outline"
            data-slot="date-picker-trigger"
            data-empty={empty}
            aria-label={ariaLabel}
            className={cn(triggerClassName, className)}
          >
            {icon === undefined ? (
              <CalendarIcon className="text-icon-subtle" />
            ) : (
              icon
            )}
            <span className="truncate">{label}</span>
          </Button>
        }
      />
      <PopoverContent
        align={align}
        data-slot="date-picker-content"
        className={cn(contentClassName, contentClassNameProp)}
      >
        {children}
      </PopoverContent>
    </Popover>
  );
}

type DatePickerProps = DatePickerBaseProps & {
  value?: Date;
  defaultValue?: Date;
  onValueChange?: (date: Date | undefined) => void;
  /** Close the popover once a date is picked. Defaults to `true`. */
  closeOnSelect?: boolean;
};

function DatePicker({
  value,
  defaultValue,
  onValueChange,
  closeOnSelect = true,
  format = "PPP",
  placeholder = "Pick a date",
  open: openProp,
  onOpenChange,
  calendarProps,
  ...props
}: DatePickerProps) {
  const [date, setDate] = useControllable<Date | undefined>(value, defaultValue, onValueChange);
  const [open, setOpen] = useControllable(openProp, false, onOpenChange);

  return (
    <DatePickerShell
      {...props}
      open={open}
      onOpenChange={setOpen}
      empty={!date}
      label={date ? formatDate(date, format) : placeholder}
    >
      <Calendar
        defaultMonth={date}
        {...calendarProps}
        mode="single"
        selected={date}
        onSelect={(next) => {
          setDate(next);
          if (closeOnSelect && next) setOpen(false);
        }}
      />
    </DatePickerShell>
  );
}

type DateRangePreset = {
  label: React.ReactNode;
  range: DateRange | (() => DateRange);
};

type DateRangePickerProps = DatePickerBaseProps & {
  value?: DateRange;
  defaultValue?: DateRange;
  onValueChange?: (range: DateRange | undefined) => void;
  /** Months shown side by side. Defaults to 2. */
  numberOfMonths?: number;
  /** Shortcuts listed beside the calendar. */
  presets?: DateRangePreset[];
};

function DateRangePicker({
  value,
  defaultValue,
  onValueChange,
  numberOfMonths = 2,
  presets,
  format = "LLL dd, y",
  placeholder = "Pick a date range",
  open,
  onOpenChange,
  calendarProps,
  ...props
}: DateRangePickerProps) {
  const [range, setRange] = useControllable<DateRange | undefined>(value, defaultValue, onValueChange);
  const [month, setMonth] = React.useState<Date | undefined>(
    calendarProps?.defaultMonth ?? range?.from,
  );

  const label = range?.from
    ? range.to
      ? `${formatDate(range.from, format)} – ${formatDate(range.to, format)}`
      : formatDate(range.from, format)
    : placeholder;

  return (
    <DatePickerShell
      {...props}
      open={open}
      onOpenChange={onOpenChange}
      empty={!range?.from}
      label={label}
    >
      <div className="flex">
        {presets && presets.length > 0 && (
          <div
            data-slot="date-picker-presets"
            className="flex w-36 shrink-0 flex-col gap-1 border-r border-border-01 p-2"
          >
            {presets.map((preset, i) => (
              <Button
                key={i}
                variant="ghost"
                size="sm"
                className="justify-start font-normal"
                onClick={() => {
                  const next =
                    typeof preset.range === "function"
                      ? preset.range()
                      : preset.range;
                  setRange(next);
                  if (next.from) setMonth(next.from);
                }}
              >
                {preset.label}
              </Button>
            ))}
          </div>
        )}
        <Calendar
          numberOfMonths={numberOfMonths}
          month={month}
          onMonthChange={setMonth}
          {...calendarProps}
          mode="range"
          selected={range}
          onSelect={setRange}
        />
      </div>
    </DatePickerShell>
  );
}

/** Common reporting ranges. Pass to `DateRangePicker` `presets`. */
const dateRangePresets: DateRangePreset[] = [
  { label: "Today", range: () => ({ from: new Date(), to: new Date() }) },
  {
    label: "Yesterday",
    range: () => {
      const yesterday = subDays(new Date(), 1);
      return { from: yesterday, to: yesterday };
    },
  },
  { label: "Last 7 days", range: () => ({ from: subDays(new Date(), 6), to: new Date() }) },
  { label: "Last 30 days", range: () => ({ from: subDays(new Date(), 29), to: new Date() }) },
  { label: "This month", range: () => ({ from: startOfMonth(new Date()), to: new Date() }) },
  {
    label: "Last month",
    range: () => {
      const last = subMonths(new Date(), 1);
      return { from: startOfMonth(last), to: endOfMonth(last) };
    },
  },
  { label: "This year", range: () => ({ from: startOfYear(new Date()), to: new Date() }) },
];

export { DatePicker, DateRangePicker, dateRangePresets };
export type {
  DatePickerProps,
  DateRangePickerProps,
  DateRangePreset,
  DatePickerCalendarProps,
};
export type { DateRange } from "react-day-picker";
