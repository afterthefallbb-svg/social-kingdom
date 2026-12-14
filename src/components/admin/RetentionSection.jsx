import React from "react";
import { CalendarCheck, CalendarDays, Repeat } from "lucide-react";

const ROYAL = "#2b4edb";

function Row({ icon: Icon, label, value, total, note }) {
  const pct = total ? Math.round((value / total) * 100) : 0;
  return (
    <div className="mt-2 rounded-xl bg-[#f6f7fb] px-3 py-2">
      <div className="flex items-center justify-between gap-2">
        <span className="flex items-center gap-1.5 text-[12px] font-semibold text-gray-700">
          <Icon size={13} style={{ color: ROYAL }} /> {label}
        </span>
        <span className="text-[16px] font-bold leading-none" style={{ color: ROYAL }}>{value ?? "–"}</span>
      </div>
      <p className="mt-1 text-[10.5px] leading-tight text-gray-500">
        {note ?? (total ? `${pct}% of the ${total} accounts old enough to count` : "No account has reached this point yet")}
      </p>
    </div>
  );
}

/* Three questions the creator asked, each answered per account: who came back
   after 7 days, who came back after 30, and who has opened it every single day
   since signing up. */
export default function RetentionSection({ data }) {
  if (!data) return null;
  const sinceLabel = data.tracking_since
    ? new Date(`${data.tracking_since}T12:00:00`).toLocaleDateString(undefined, { month: "short", day: "numeric" })
    : null;
  return (
    <section className="rounded-2xl bg-white p-3.5 sk-lift-sm">
      <div className="flex items-center gap-2">
        <Repeat size={16} style={{ color: ROYAL }} />
        <p className="text-[13px] font-bold text-gray-900">People who came back after signing up</p>
      </div>
      <p className="mt-0.5 text-[10.5px] leading-tight text-gray-500">
        Each account is counted once, however many times it opened the app.
      </p>
      <Row icon={CalendarDays} label="Came back 7 days later" value={data.returned_7} total={data.eligible_7} />
      <Row icon={CalendarDays} label="Came back 30 days later" value={data.returned_30} total={data.eligible_30} />
      <Row
        icon={CalendarCheck}
        label="Opened it every day since signing up"
        value={data.perfect}
        note={`${data.active_today ?? 0} account${data.active_today === 1 ? "" : "s"} opened it today`}
      />
      <p className="mt-2 text-[10px] leading-tight text-gray-400">
        {sinceLabel
          ? `Daily tracking started ${sinceLabel}. Accounts that joined before then are left out of the 7-day and 30-day figures, because those days were never recorded.`
          : "Daily tracking has not recorded a visit yet, so these fill in from the first day someone opens the app."}
      </p>
    </section>
  );
}