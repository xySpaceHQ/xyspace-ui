import { type SVGProps } from "react";

const SidebarPanel = (props: SVGProps<SVGSVGElement>) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="18"
      height="18"
      fill="none"
      viewBox="0 0 18 18"
      {...props}
    >
      <path
        stroke="currentColor"
        d="M6.188 3.375v11.25m9-11.25H2.813a.563.563 0 0 0-.563.563v10.125c0 .31.252.562.563.562h12.375c.31 0 .562-.252.562-.562V3.938a.56.56 0 0 0-.562-.563"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth=".9"
      />
    </svg>
  );
};

export default SidebarPanel;
