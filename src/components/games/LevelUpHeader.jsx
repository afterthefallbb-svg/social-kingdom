import React from "react";
import { Gamepad2 } from "lucide-react";
import { levelUpLinkProps } from "@/lib/levelUpApp";

/* Level Up's own header strip: the section's mark, then the toggles that move
   between its hub and the playable games library. */
export default function LevelUpHeader({ tabs, tab, onTab, counts = {} }) {
  return (
    <div className="border-b border-border bg-card/70 px-3 pb-2 backdrop-blur">
      <div className="flex items-center gap-2 pt-2">
        <span className="grid h-7 w-7 place-items-center rounded-xl bg-primary/15 text-primary">
          <Gamepad2 size={16} />
        </span>
        <p className="text-[12px] font-extrabold uppercase tracking-[.18em] text-foreground">Level Up</p>
        <a {...levelUpLinkProps()} className="ml-auto text-[11px] font-semibold text-primary">Open Gamer Hub</a>
      </div>
      <div role="tablist" aria-label="Level Up sections" className="mt-2 flex gap-2 overflow-x-auto no-scrollbar">
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            role="tab"
            aria-selected={tab === t.key}
            onClick={() => onTab(t.key)}
            className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-semibold transition-colors ${
              tab === t.key ? "bg-primary text-white shadow-sm" : "bg-muted text-muted-foreground"
            }`}
          >
            {t.label}
            {counts[t.key] > 0 && <span className="ml-1.5 text-xs opacity-80">{counts[t.key]}</span>}
          </button>
        ))}
      </div>
    </div>
  );
}