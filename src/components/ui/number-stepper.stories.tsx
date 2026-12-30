import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { NumberStepper } from "./number-stepper";

const meta = {
  title: "UI/NumberStepper",
  parameters: { layout: "centered" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: function Render() {
    const [value, setValue] = useState(3);
    return (
      <NumberStepper
        ariaLabel="Photos"
        value={value}
        onChange={setValue}
        min={1}
        max={5}
      />
    );
  },
};
