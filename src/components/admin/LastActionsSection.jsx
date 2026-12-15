import React from "react";
import { MousePointerClick, PhoneOff, TrendingDown, UserX } from "lucide-react";

const ROYAL = "#2b4edb";

function ActionList({ group }) {
  if (!group?.actions?.length) {
    return <p className="mt-2 text-[11px] leading-tight text-gray-500">Nothing recorded for this group yet.</p>;
  }
  return (
    <div className="mt-2 space-y-1.5">
      {group.actions.map((action) => (
        <div
          key={`${action.label}-${action.page}`}
          className="flex items-start justify-between gap-2 rounded-lg bg-[#f6f7fb] px-2.5 py-1.5"
        >
          <div className="min-w-0">
            <p className="truncate text-[12px] font-semibold text-gray-800">{action.label}</p>
            <p className="truncate text-[10.5px] text-gray-500">on {action.page}</p>
          </div>
          <span className="shrink-0 text-[12px] font-bold" style={{ color: ROYAL }}>
            {action.count}
          </span>
        </div>
      ))}
    </div>
  );
}

function Metric({ icon: Icon, title, meaning, group }) {
  return (
    <div className="mt-3 rounded-xl border border-gray-200 px-3 py-2.5">
      <div className="flex items-start justify-between gap-2">
        <span className="flex items-center gap-1.5 text-[12.5px] font-bold text-gray-900">
          <Icon size={14} style={{ color: ROYAL }} /> {title}
        </span>
        <span className="shrink-0 text-[16px] font-bold leading-none" style={{ color: ROYAL }}>
          {group?.people ?? 0}
        </span>
      </div>
      <p className="mt-1 text-[10.5px] leading-tight text-gray-500">{meaning}</p>
      <ActionList group={group} />
    </div>
  );
}

/* The three questions the creator asked, each answered with the exact control
   people last pressed and the page it was on. */
export default function LastActionsSection({ data }) {
  const groups = data?.last_actions;
  if (!groups) return null;
  return (
    <section className="rounded-2xl bg-white p-3.5 sk-lift-sm">
      <div className="flex items-center gap-2">
        <MousePointerClick size={16} style={{ color: ROYAL }} />
        <p className="text-[13px] font-bold text-gray-900">The last thing each person did before they stopped</p>
      </div>
      <p className="mt-0.5 text-[10.5px] leading-tight text-gray-500">
        The exact control pressed, and the page it was on. Each person is counted once, by their most recent press.
      </p>

      <Metric
        icon={PhoneOff}
        title="Before they stopped opening the installed app"
        meaning="Android, quiet for 30 days or more — most likely uninstalled or given up on. Google never reports an uninstall to the app, so this is the closest it can get."
        group={groups.uninstalled}
      />
      <Metric
        icon={TrendingDown}
        title="Installed, drifting away"
        meaning="Android, quiet for 7 to 29 days — still on the phone but losing interest. The clearest place to look for friction."
        group={groups.gone_quiet}
      />
      <Metric
        icon={UserX}
        title="Came but never opened the installed app"
        meaning="From the website or a browser, quiet for a day or more, and never opened the installed app."
        group={groups.never_installed}
      />

      <p className="mt-2.5 text-[10px] leading-tight text-gray-400">
        Recording of the last pressed control starts today, so these lists fill in as people use the app from now on.
        Typed text is never recorded — only the name of the control and its page.
      </p>
    </section>
  );
}