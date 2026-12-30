"use client";

import { useCallback, useLayoutEffect, useRef, useState } from "react";

export function useTabIndicator(activeKey: string, deps: unknown[] = []) {
  const tabRefs = useRef<Record<string, HTMLElement | null>>({});
  const [indicator, setIndicator] = useState({ left: 0, width: 0 });

  useLayoutEffect(() => {
    const updateIndicator = () => {
      const node = tabRefs.current[activeKey];
      if (node) {
        setIndicator({ left: node.offsetLeft, width: node.offsetWidth });
      }
    };

    updateIndicator();

    // Re-measure when the tab resizes, e.g. a hidden container becoming visible
    const node = tabRefs.current[activeKey];
    const observer = new ResizeObserver(updateIndicator);
    if (node) observer.observe(node);

    window.addEventListener("resize", updateIndicator);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", updateIndicator);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeKey, ...deps]);

  const registerTab = useCallback(
    (key: string) => (el: HTMLElement | null) => {
      tabRefs.current[key] = el;
    },
    [],
  );

  return { indicatorStyle: indicator, registerTab };
}
