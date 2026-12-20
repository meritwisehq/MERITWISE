"use client";

import React from "react";
import { SquashToggle } from "./SquashToggle";

export interface MorphTabItem {
  id: string;
  label: string;
  count?: number;
}

interface MorphTabsProps {
  items: readonly MorphTabItem[];
  activeId: string;
  onChange: (id: string) => void;
  layoutId?: string;
  ariaLabel?: string;
  className?: string;
}

/**
 * Fluid physics squash-and-stretch tab selector built on SquashToggle.
 */
export function MorphTabs({
  items,
  activeId,
  onChange,
  layoutId = "mw-morph-tab-pill",
  ariaLabel = "Section tabs",
  className,
}: MorphTabsProps) {
  return (
    <SquashToggle
      role="tablist"
      layoutId={layoutId}
      ariaLabel={ariaLabel}
      value={activeId}
      onChange={onChange}
      className={className}
      options={items.map((item) => ({
        value: item.id,
        label: item.label,
        count: item.count,
      }))}
    />
  );
}
