import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { addDays, format, subDays } from "date-fns";
import { ChevronDownIcon } from "lucide-react";

import {
  DatePicker,
  DateRangePicker,
  dateRangePresets,
  type DateRange,
} from "./date-picker";
import { Label } from "./label";

const meta = {
  title: "UI/Date Picker",
  component: DatePicker,
  parameters: {
    layout: "centered",
  },
} satisfies Meta<typeof DatePicker>;

export default meta;
type Story = StoryObj<typeof meta>;

const thisYear = new Date().getFullYear();

export const Default: Story = {
  render: () => {
    const [date, setDate] = useState<Date | undefined>();
    return (
      <div className="flex w-60 flex-col gap-2">
        <Label htmlFor="date-picker">Date</Label>
        <DatePicker id="date-picker" value={date} onValueChange={setDate} />
      </div>
    );
  },
};

export const DateRangePickerStory: Story = {
  name: "Date Range Picker",
  render: () => {
    const [range, setRange] = useState<DateRange | undefined>({
      from: new Date(thisYear, 0, 20),
      to: addDays(new Date(thisYear, 0, 20), 20),
    });
    return (
      <div className="flex w-72 flex-col gap-2">
        <Label htmlFor="date-picker-range">Date range</Label>
        <DateRangePicker
          id="date-picker-range"
          value={range}
          onValueChange={setRange}
          presets={dateRangePresets}
          calendarProps={{
            captionLayout: "dropdown",
            startMonth: new Date(thisYear - 10, 0),
            endMonth: new Date(thisYear + 10, 11),
          }}
        />
      </div>
    );
  },
};

export const DateOfBirth: Story = {
  render: () => (
    <div className="flex w-60 flex-col gap-2">
      <Label htmlFor="date-of-birth">Date of birth</Label>
      <DatePicker
        id="date-of-birth"
        format="dd/MM/yyyy"
        placeholder="Select date"
        icon={null}
        className="justify-between"
        calendarProps={{
          captionLayout: "dropdown",
          startMonth: new Date(1920, 0),
          endMonth: new Date(),
          disabled: { after: new Date() },
        }}
      />
    </div>
  ),
};

export const WithTrailingIcon: Story = {
  render: () => (
    <div className="w-60">
      <DatePicker
        aria-label="Due date"
        icon={null}
        placeholder={
          <span className="flex w-full items-center justify-between">
            Due date <ChevronDownIcon className="text-icon-subtle" />
          </span>
        }
      />
    </div>
  ),
};

export const DateRangeWithPresets: Story = {
  render: () => {
    const today = new Date();
    const [range, setRange] = useState<DateRange | undefined>({
      from: subDays(today, 7),
      to: today,
    });
    return (
      <div className="flex w-72 flex-col gap-2">
        <Label htmlFor="date-range-presets">Reporting period</Label>
        <DateRangePicker
          id="date-range-presets"
          value={range}
          onValueChange={setRange}
          numberOfMonths={1}
          presets={dateRangePresets}
          calendarProps={{
            captionLayout: "dropdown",
            startMonth: new Date(thisYear - 10, 0),
            endMonth: today,
            disabled: { after: today },
          }}
        />
        <p className="text-xs text-subtext-01">
          {range?.from && range.to
            ? `${format(range.from, "PP")} → ${format(range.to, "PP")}`
            : "No range selected"}
        </p>
      </div>
    );
  },
};

export const Disabled: Story = {
  render: () => (
    <div className="w-60">
      <DatePicker aria-label="Date" disabled defaultValue={new Date()} />
    </div>
  ),
};
