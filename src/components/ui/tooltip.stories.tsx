import type { Meta, StoryObj } from "@storybook/react-vite";
import { Info } from "@/icons";
import { Button } from "./button";
import { IconTooltip } from "./icon-tooltip";
import { InfoTooltip } from "./info-tooltip";
import { Tooltip, TooltipContent, TooltipTrigger } from "./tooltip";
import { TooltipButton } from "./tooltip-button";

const meta = {
  title: "UI/Tooltip",
  parameters: { layout: "centered" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <Tooltip defaultOpen>
      <TooltipTrigger asChild>
        <Button size="sm">Hover me</Button>
      </TooltipTrigger>
      <TooltipContent>Tooltip</TooltipContent>
    </Tooltip>
  ),
};

export const OnIcon: Story = {
  render: () => (
    <IconTooltip tooltip="Information">
      <Info />
    </IconTooltip>
  ),
};

export const OnButton: Story = {
  render: () => (
    <TooltipButton tooltip="Information">
      <Info />
    </TooltipButton>
  ),
};

export const Explaining: Story = {
  render: () => <InfoTooltip tooltip="What this setting does" />,
};
