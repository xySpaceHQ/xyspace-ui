import type { Meta, StoryObj } from "@storybook/react-vite";
import { Switch } from "./switch";

const meta = {
  title: "UI/Switch",
  parameters: { layout: "centered" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => <Switch aria-label="Setting" />,
};

export const Checked: Story = {
  render: () => <Switch aria-label="Setting" defaultChecked />,
};

export const Disabled: Story = {
  render: () => <Switch aria-label="Setting" disabled />,
};
