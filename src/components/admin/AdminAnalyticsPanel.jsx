import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowDownToLine, BookOpen, CalendarCheck, DoorOpen, Download, Eye, SkipForward, UserPlus, Users, X } from "lucide-react";
import { base44 } from "@/api/base44Client";
import RetentionSection from "@/components/admin/RetentionSection";
import LastActionsSection from "@/components/admin/LastActionsSection";
import { loadLocalAnalytics } from "@/lib/analyticsLocal";

const ROYAL = "#2b4edb";

function Block({ icon: Icon, value, label, sub }) {
  return (
    <div className="rounded-2xl bg-white p-3.5 sk-lift-sm">
      <Icon size={17} style={{ color: ROYAL }} />
      <p className="mt-1 text-[26px] leading-none font-bold text-gray-900">{value ?? "–"}</p>
      <p className="mt-1 text-[12px] font-semibold text-gray-800">{label}</p>
      {sub && <p className="mt-0.5 text-[10.5px] leading-tight text-gray-500">{sub}</p>}
    </div>
  );
}

function BarList({ rows, limit = 5 }) {
  if (!rows?.length) {
    return <p className="mt-2 text-[11px] leading-tight text-gray-500">Nothing recorded yet.</p>;
  }
  const max = Math.max(1, ...rows.map((r) => r.count));
  return (
    <div className="mt-2 space-y-1.5">
      {rows.slice(0, limit).map(({ label, count }) => (
        <div key={label} className="relative overflow-hidden rounded-lg bg-[#f6f7fb] px-2.5 py-1.5">
          <div className="absolute inset-y-0 left-0 rounded-lg opacity-20" style={{ width: `${Math.max(8, (count / max) * 100)}%`, background: ROYAL }} />
          <div className="relative flex items-center justify-between gap-2">
            <span className="truncate text-[12px] font-semibold text-gray-800">{label}</span>
            <span className="shrink-0 text-[12px] font-bold" style={{ color: ROYAL }}>{count}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

const LABELS = {
  "/": "Event map",
  "/map": "Event map",
  "/browse": "Social hub",
  "/register": "Sign up",
  "/login": "Log in",
  "/stream": "Stream",
  "/clicks": "CliQs",
  "/messages": "Messages",
  "/profile": "Profile",
};

function pageLabel(path) {
  if (!path) return "Unknown";
  if (LABELS[path]) return LABELS[path];
  if (path.startsWith("/event/")) return "Event page";
  if (path.startsWith("/profile")) return "Profile page";
  if (path.startsWith("/clicks/")) return "CliQ page";
  if (path.startsWith("/listing/")) return "Listing page";
  if (path.startsWith("/browse/")) return "Category page";
  return path;
}

const localDay = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

const dayLabel = (day) => {
  const parsed = new Date(`${day}T12:00:00`);
  return Number.isNaN(parsed.getTime())
    ? day
    : parsed.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });
};

/* Everything the creator wants at a glance, opened from the eye at the top of
   the hub instead of sitting on the hub itself. */
export default function AdminAnalyticsPanel({ open, onClose }) {
  const [data, setData] = useState(null);
  const [retention, setRetention] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!open) return undefined;
    let active = true;
    setFailed(false);
    // "Today" means the creator's own day, so the page sends its midnight.
    const midnight = new Date();
    midnight.setHours(0, 0, 0, 0);
    const weekAgo = new Date(midnight);
    weekAgo.setDate(weekAgo.getDate() - 6);
    const params = {
      since: midnight.toISOString(),
      day: localDay(midnight),
      since_day: localDay(weekAgo),
    };
    // The numbers are read straight from the recorded visits, so the panel
    // opens even when the analytics service can't be reached.
    (async () => {
      let local = null;
      try {
        const res = await base44.functions.invoke("getVisitorInsights", params);
        if (!res?.data) throw new Error("no numbers");
        if (!active) return;
        setData(res.data);
        base44.functions
          .invoke("getRetention", {})
          .then((r) => active && setRetention(r?.data || null))
          .catch(async () => {
            const fallback = await loadLocalAnalytics(params).catch(() => null);
            if (active && fallback?.retention) setRetention(fallback.retention);
          });
        return;
      } catch {
        local = await loadLocalAnalytics(params).catch(() => null);
      }
      if (!active) return;
      if (local) {
        setData(local.data);
        setRetention(local.retention);
      } else {
        setFailed(true);
      }
    })();
    return () => {
      active = false;
    };
  }, [open]);

  if (!open || typeof document === "undefined") return null;

  const tour = data?.tour || { watched: 0, skipped: 0, total: 0 };
  const watchedPct = tour.total ? Math.round((tour.watched / tour.total) * 100) : 0;
  const playTaps = data?.play_taps ?? 0;
  const appOpens = data?.app_opens ?? 0;
  const playTapsToday = data?.play_taps_today ?? 0;
  const appOpensToday = data?.app_opens_today ?? 0;
  const signedInToday = data?.signed_in_today ?? 0;
  const dayRows = (data?.signed_in_days || []).map((row) => ({
    label: dayLabel(row.day),
    count: row.count,
  }));

  return createPortal(
    <div className="fixed inset-0 z-[960] overflow-y-auto bg-[#fbfbfc]" style={{ paddingTop: "env(safe-area-inset-top)" }}>
      <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-gray-200 bg-white/95 px-4 py-3 backdrop-blur">
        <div className="flex items-center gap-2">
          <Eye size={19} style={{ color: ROYAL }} />
          <div>
            <p className="text-[15px] font-bold leading-none text-gray-900">Your numbers</p>
            <p className="mt-1 text-[10.5px] leading-none text-gray-500">Only you can see this</p>
          </div>
        </div>
        <button type="button" onClick={onClose} aria-label="Close" className="flex h-9 w-9 items-center justify-center rounded-full bg-[#f0f2f8]">
          <X size={18} style={{ color: ROYAL }} />
        </button>
      </div>

      {!data && !failed && (
        <div className="mt-10 flex items-center justify-center gap-2 text-xs text-gray-500">
          <div className="h-4 w-4 animate-spin rounded-full border-2 border-gray-200 border-t-gray-500" />
          Loading your numbers…
        </div>
      )}

      {failed && <p className="px-4 pt-6 text-xs text-gray-500">These numbers could not load just now.</p>}

      {data && (
        <div className="space-y-5 px-4 py-4 pb-16">
          <div className="grid grid-cols-2 gap-3">
            <Block
              icon={Download}
              value={appOpens}
              label="Opened the installed app"
              sub={`${appOpensToday} today · already had it installed and came back in — not a count of installs`}
            />
            <Block
              icon={ArrowDownToLine}
              value={playTaps}
              label="Tapped Get it on Google Play"
              sub={`${playTapsToday} today · clicks on our Play link, before Google installs it`}
            />
            <Block icon={UserPlus} value={data.signups} label="Total sign ups" sub="every account ever created" />
            <Block icon={UserPlus} value={data.signups_today} label="Sign ups today" sub="accounts created since midnight" />
            <Block icon={Users} value={data.users_total} label="Total users" sub="accounts on the app right now" />
            <Block icon={Eye} value={data.total_views} label="Total views" sub="every time the app is opened" />
            <Block icon={Users} value={data.visitors} label="Individual viewers" sub="different people, each counted once" />
          </div>

          <section className="rounded-2xl bg-white p-3.5 sk-lift-sm">
            <div className="flex items-center gap-2">
              <CalendarCheck size={16} style={{ color: ROYAL }} />
              <p className="text-[13px] font-bold text-gray-900">Signed-up people who opened the app</p>
            </div>
            <p className="mt-2 text-[30px] font-bold leading-none text-gray-900">{signedInToday}</p>
            <p className="mt-1 text-[11px] font-semibold text-gray-600">
              today · accounts that opened the app since midnight, each counted once
            </p>
            <p className="mt-3 text-[10.5px] font-semibold text-gray-600">Each of the last 7 days</p>
            <BarList rows={dayRows} limit={7} />
          </section>

          <RetentionSection data={retention} />

          <LastActionsSection data={data} />

          <p className="px-1 text-[10.5px] leading-tight text-gray-500">
            Why this note: installs and uninstalls happen on the Google Play Store, on Google's side, so an app can
            never see them — Google counts them, and reports them in Play Console. What the app can see is only the two
            numbers above: clicks on our Play link, and people opening the app once it is installed. Someone who
            installs but never opens it, or who uninstalls it, never shows up here. Your real install and uninstall
            totals are in Play Console.
          </p>

          <section className="rounded-2xl bg-white p-3.5 sk-lift-sm">
            <div className="flex items-center gap-2">
              <BookOpen size={16} style={{ color: ROYAL }} />
              <p className="text-[13px] font-bold text-gray-900">The walkthrough</p>
            </div>
            <div className="mt-2 flex h-2.5 overflow-hidden rounded-full bg-[#e8ecf7]">
              <div style={{ width: `${watchedPct}%`, background: ROYAL }} />
            </div>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <div className="rounded-xl bg-[#f6f7fb] px-3 py-2">
                <p className="flex items-center gap-1 text-[10.5px] font-semibold text-gray-600"><BookOpen size={12} style={{ color: ROYAL }} /> Watched</p>
                <p className="text-[18px] font-bold leading-tight text-gray-900">{tour.watched}</p>
              </div>
              <div className="rounded-xl bg-[#f6f7fb] px-3 py-2">
                <p className="flex items-center gap-1 text-[10.5px] font-semibold text-gray-600"><SkipForward size={12} style={{ color: ROYAL }} /> Skipped</p>
                <p className="text-[18px] font-bold leading-tight text-gray-900">{tour.skipped}</p>
              </div>
            </div>
            <p className="mt-2 text-[10.5px] leading-tight text-gray-500">
              {tour.total
                ? `${watchedPct}% of the ${tour.total} people who saw it watched it through.`
                : "No one has reached the walkthrough yet."}
            </p>
          </section>

          <section className="rounded-2xl bg-white p-3.5 sk-lift-sm">
            <div className="flex items-center gap-2">
              <DoorOpen size={16} style={{ color: ROYAL }} />
              <p className="text-[13px] font-bold text-gray-900">Where people left without signing up</p>
            </div>
            <p className="mt-0.5 text-[10.5px] leading-tight text-gray-500">
              The last screen each of the {data.guests ?? 0} visitors who never created an account had open when they
              left — the pages worth fixing first.
            </p>
            <BarList rows={(data.guest_exits || []).map((r) => ({ label: pageLabel(r.label), count: r.count }))} />
          </section>

          <p className="px-1 text-[10px] leading-tight text-gray-400">
            Views, viewers, sign ups, total users and walkthrough numbers are measured by the app itself, across every
            record. Play Store taps and installed-app opens are the only install-related signals the app can see, so
            they always read far lower than Play Console and Google Ads install counts. Today's numbers count from
            midnight your time.
          </p>
        </div>
      )}
    </div>,
    document.body
  );
}