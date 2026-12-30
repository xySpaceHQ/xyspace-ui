import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { FilterPopover } from "./filter-popover";
import { Input } from "./input";

const meta = {
  title: "UI/FilterPopover",
  parameters: { layout: "centered" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: function Render() {
    const [open, setOpen] = useState(true);
    return (
      <FilterPopover
        open={open}
        onOpenChange={setOpen}
        onApply={() => setOpen(false)}
        onReset={() => setOpen(false)}
        activeCount={2}
      >
        <Input inputSize="sm" aria-label="Name" placeholder="Name" />
      </FilterPopover>
    );
  },
};
