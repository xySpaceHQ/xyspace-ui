import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { SegmentedTabs } from "./segmented-tabs";

const meta = {
  title: "UI/SegmentedTabs",
  parameters: { layout: "centered" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: function Render() {
    const [value, setValue] = useState("square");
    return (
      <SegmentedTabs
        ariaLabel="Shape"
        value={value}
        onChange={setValue}
        className="w-80"
        tabs={[
          { value: "square", label: "Square" },
          { value: "hexagon", label: "Hexagon" },
          { value: "h3", label: "H3", active: false },
        ]}
      />
    );
  },
};
