import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { BookOpen, DoorOpen, Eye, PlayCircle, SkipForward, UserPlus, Users, X } from "lucide-react";
import { base44 } from "@/api/base44Client";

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

function Row({ label, value, strong }) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl bg-[#f6f7fb] px-3 py-2">
      <span className={`text-[12.5px] ${strong ? "font-bold text-gray-900" : "font-semibold text-gray-700"}`}>{label}</span>
      <span className="shrink-0 text-[13px] font-bold" style={{ color: ROYAL }}>{value ?? 0}</span>
    </div>
  );
}

function BarList({ rows }) {
  if (!rows?.length) {
    return <p className="mt-2 text-[11px] leading-tight text-gray-500">Nothing recorded yet.</p>;
  }
  const max = Math.max(1, ...rows.map((r) => r.count));
  return (
    <div className="mt-2 space-y-1.5">
      {rows.slice(0, 5).map(({ label, count }) => (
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
  "/": "Social hub",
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

/* Everything the creator wants at a glance, opened from the eye at the top of
   the hub instead of sitting on the hub itself. */
export default function AdminAnalyticsPanel({ open, onClose }) {
  const [data, setData] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!open) return undefined;
    let active = true;
    setFailed(false);
    base44.functions
      .invoke("getVisitorInsights", {})
      .then((res) => active && setData(res?.data || null))
      .catch(() => active && setFailed(true));
    return () => {
      active = false;
    };
  }, [open]);

  if (!open || typeof document === "undefined") return null;

  const tour = data?.tour || { watched: 0, skipped: 0, total: 0 };
  const watchedPct = tour.total ? Math.round((tour.watched / tour.total) * 100) : 0;
  const leaving = data?.leaving || { map_map: 0, map_other: 0, hub_hub: 0, hub_other: 0 };
  const downloads = data?.downloads || { play_taps: 0, app_opens: 0 };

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
            <Block icon={Eye} value={data.total_views} label="Total views" sub="every time the app is opened" />
            <Block icon={Users} value={data.visitors} label="Individual viewers" sub="different people, counted once" />
            <Block icon={UserPlus} value={data.signups} label="Sign ups" sub="accounts created" />
            <Block
              icon={PlayCircle}
              value={downloads.play_taps + downloads.app_opens}
              label="Downloads"
              sub={`${downloads.play_taps} tapped Google Play · ${downloads.app_opens} opened the installed app`}
            />
          </div>

          <section className="rounded-2xl bg-white p-3.5 sk-lift-sm">
            <div className="flex items-center gap-2">
              <DoorOpen size={16} style={{ color: ROYAL }} />
              <p className="text-[13px] font-bold text-gray-900">Landed, looked, left</p>
            </div>
            <p className="mt-0.5 text-[10.5px] leading-tight text-gray-500">
              Where each person arrived and the page they were on when they left.
            </p>
            <div className="mt-2 space-y-1.5">
              <Row label="Arrived on the event map, left from the map" value={leaving.map_map} />
              <Row label="Arrived on the event map, left somewhere else" value={leaving.map_other} />
              <Row label="Arrived on the social hub, left from the hub" value={leaving.hub_hub} />
              <Row label="Arrived on the social hub, left somewhere else" value={leaving.hub_other} />
              <Row label="Left without signing up" value={data.guests} strong />
            </div>
          </section>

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
              <p className="text-[13px] font-bold text-gray-900">Left on this page</p>
            </div>
            <p className="mt-0.5 text-[10.5px] leading-tight text-gray-500">
              The screens people quit from — the ones worth working on first.
            </p>
            <BarList rows={(data.exits || []).map((r) => ({ label: pageLabel(r.label), count: r.count }))} />
          </section>

          <p className="px-1 text-[10px] leading-tight text-gray-400">
            Views, viewers, sign ups and walkthrough numbers are measured by the app itself. Play Store taps and opens
            from the installed app are the closest download signals the app can see; Google's own install count is in Play Console.
          </p>
        </div>
      )}
    </div>,
    document.body
  );
}