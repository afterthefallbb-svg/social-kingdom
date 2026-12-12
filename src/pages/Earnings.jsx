import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Link } from "react-router-dom";
import { DollarSign, Loader2 } from "lucide-react";
import { money, payoutSummary, SETUP_FEE } from "@/lib/ticketing";

const FB = "#2b4edb";

/** The app owner's money view: what came in, the 25% that stays, and what each
    host is owed. */
export default function Earnings() {
  const [me, setMe] = useState(null);
  const [orders, setOrders] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      const user = await base44.auth.me().catch(() => null);
      if (!active) return;
      setMe(user);
      if (user?.role !== "admin") {
        setLoading(false);
        return;
      }
      const [o, a, e] = await Promise.all([
        base44.entities.TicketOrder.filter({ status: "paid" }, { sort: "-created_date", limit: 200 }).catch(() => ({ items: [] })),
        base44.entities.HostAccount.list({ limit: 200 }).catch(() => ({ items: [] })),
        base44.entities.Event.filter({ ticketed: true }, { limit: 200 }).catch(() => ({ items: [] })),
      ]);
      if (!active) return;
      setOrders(o.items || []);
      setAccounts(a.items || []);
      setEvents(e.items || []);
      setLoading(false);
    })();
    return () => { active = false; };
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="animate-spin text-gray-400" />
      </div>
    );
  }

  if (me?.role !== "admin") {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 text-center text-sm text-gray-500">
        This page is for the app owner.
      </div>
    );
  }

  const gross = orders.reduce((s, o) => s + (Number(o.amount) || 0), 0);
  const platform = orders.reduce((s, o) => s + (Number(o.platform_fee) || 0), 0);
  const owed = orders.reduce((s, o) => s + (Number(o.host_share) || 0), 0);
  const checkedIn = orders.filter((o) => o.checked_in).length;

  // The app's own money: a quarter of every ticket, plus the setup fee each
  // earning gathering pays once (waived for hosts who brought ten friends).
  const setupFees = events
    .filter((e) => e.setup_fee_paid && !e.setup_fee_waived)
    .reduce((s, e) => s + (Number(e.setup_fee) || SETUP_FEE), 0);
  const setupDue = events.filter((e) => !e.setup_fee_paid && !e.setup_fee_waived).length;
  const income = platform + setupFees;

  const byHost = {};
  orders.forEach((o) => {
    const key = o.host_id || "unknown";
    if (!byHost[key]) byHost[key] = { name: o.host_name || "Host", amount: 0, tickets: 0 };
    byHost[key].amount += Number(o.host_share) || 0;
    byHost[key].tickets += 1;
  });

  const accountFor = (hostId) => accounts.find((a) => a.user_id === hostId);

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      <div className="px-4 py-4 text-white" style={{ background: FB }}>
        <h1 className="text-xl font-bold flex items-center gap-2">
          <DollarSign size={20} /> Earnings
        </h1>
        <p className="text-xs opacity-80">Your 25% share and setup fees — only you can see this page</p>
      </div>

      <div className="p-4 space-y-4 max-w-2xl mx-auto">
        <div className="rounded-2xl p-4 text-white shadow-md" style={{ background: FB }}>
          <p className="text-[10px] font-bold uppercase tracking-widest opacity-80">Your income</p>
          <p className="mt-1 text-3xl font-black">{money(income)}</p>
          <p className="mt-1 text-xs opacity-85">
            {money(platform)} from the 25% share · {money(setupFees)} from setup fees
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2 text-center">
          <div className="rounded-2xl bg-white p-3 shadow-sm">
            <p className="text-xl font-black" style={{ color: FB }}>{money(gross)}</p>
            <p className="text-[10px] font-semibold uppercase tracking-wide text-gray-500">Ticket money collected</p>
          </div>
          <div className="rounded-2xl bg-white p-3 shadow-sm">
            <p className="text-xl font-black" style={{ color: FB }}>{money(owed)}</p>
            <p className="text-[10px] font-semibold uppercase tracking-wide text-gray-500">Owed to hosts</p>
          </div>
          <div className="rounded-2xl bg-white p-3 shadow-sm">
            <p className="text-xl font-black" style={{ color: FB }}>{money(platform)}</p>
            <p className="text-[10px] font-semibold uppercase tracking-wide text-gray-500">Your 25% of tickets</p>
          </div>
          <div className="rounded-2xl bg-white p-3 shadow-sm">
            <p className="text-xl font-black" style={{ color: FB }}>{money(setupFees)}</p>
            <p className="text-[10px] font-semibold uppercase tracking-wide text-gray-500">Setup fees earned</p>
          </div>
        </div>

        {setupDue > 0 && (
          <p className="text-center text-[11px] text-gray-500">
            {setupDue} earning {setupDue === 1 ? "gathering hasn't" : "gatherings haven't"} paid the{" "}
            {money(SETUP_FEE)} setup fee yet.
          </p>
        )}

        <div className="rounded-2xl bg-white p-4 shadow-sm">
          <p className="font-bold text-gray-900">Payouts by host</p>
          {Object.keys(byHost).length === 0 ? (
            <p className="mt-2 text-xs text-gray-500">No paid tickets yet.</p>
          ) : (
            <div className="mt-2 space-y-2">
              {Object.entries(byHost).map(([id, h]) => {
                const acc = accountFor(id);
                return (
                  <div key={id} className="flex items-center justify-between gap-2 border-b border-gray-100 pb-2 last:border-0">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-gray-900">{h.name}</p>
                      <p className="text-[11px] text-gray-500">
                        {h.tickets} ticket{h.tickets === 1 ? "" : "s"} ·{" "}
                        {acc ? payoutSummary(acc) : "No payout details yet"}
                      </p>
                    </div>
                    <p className="shrink-0 text-sm font-bold" style={{ color: FB }}>{money(h.amount)}</p>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="rounded-2xl bg-white p-4 shadow-sm">
          <p className="font-bold text-gray-900">Ticketed gatherings</p>
          {events.length === 0 ? (
            <p className="mt-2 text-xs text-gray-500">No one is selling tickets yet.</p>
          ) : (
            <div className="mt-2 space-y-2">
              {events.map((e) => (
                <div key={e.id} className="flex items-center justify-between gap-2 border-b border-gray-100 pb-2 last:border-0">
                  <Link to={`/event/${e.id}`} className="min-w-0">
                    <p className="truncate text-sm font-semibold text-gray-900">{e.title}</p>
                    <p className="text-[11px] text-gray-500">
                      {money(e.ticket_price)} cover · setup{" "}
                      {e.setup_fee_waived ? "free (referrals)" : e.setup_fee_paid ? `paid ${money(e.setup_fee)}` : `${money(e.setup_fee)} due`}
                    </p>
                  </Link>
                  <p className="shrink-0 text-xs font-bold text-gray-500">
                    {orders.filter((o) => o.event_id === e.id).length} sold
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl bg-white p-4 shadow-sm">
          <p className="font-bold text-gray-900">Tickets sold</p>
          <p className="mt-1 text-[11px] text-gray-500">{checkedIn} checked in at the door</p>
          <div className="mt-2 space-y-2">
            {orders.slice(0, 40).map((o) => (
              <div key={o.id} className="flex items-center justify-between gap-2 border-b border-gray-100 pb-2 last:border-0">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-gray-900">{o.attendee_name || "Guest"}</p>
                  <p className="truncate text-[11px] text-gray-500">
                    {o.event_title} · {o.payment_method === "cashapp" ? "Cash App" : "Card"}
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="text-sm font-bold text-gray-900">{money(o.amount)}</p>
                  <p className="text-[10px] text-gray-500">{o.checked_in ? "In" : "Not in"}</p>
                </div>
              </div>
            ))}
            {orders.length === 0 && <p className="text-xs text-gray-500">No paid tickets yet.</p>}
          </div>
        </div>
      </div>
    </div>
  );
}