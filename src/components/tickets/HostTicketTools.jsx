import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Copy, QrCode, Users, Check, CreditCard, Loader2 } from "lucide-react";
import { toast } from "@/components/ui/use-toast";
import TicketScanner from "@/components/tickets/TicketScanner";
import HostPayoutForm from "@/components/tickets/HostPayoutForm";
import {
  money, newReferralCode, referralLink, myHostAccount, referralCount, REFERRALS_REQUIRED,
} from "@/lib/ticketing";

const FB = "#2b4edb";

/** The host's side of a ticketed gathering: invite link, payout account, ticket
    sales, Cash App confirmations and the door scanner. */
export default function HostTicketTools({ event, me, onChanged }) {
  const [orders, setOrders] = useState([]);
  const [account, setAccount] = useState(null);
  const [code, setCode] = useState(null);
  const [joined, setJoined] = useState(0);
  const [scannerOpen, setScannerOpen] = useState(false);
  const [payoutOpen, setPayoutOpen] = useState(false);
  const [busyId, setBusyId] = useState("");

  async function load() {
    const page = await base44.entities.TicketOrder
      .filter({ event_id: event.id }, { sort: "-created_date", limit: 100 })
      .catch(() => ({ items: [] }));
    setOrders(page.items || []);
  }

  useEffect(() => {
    if (!me || !event?.id) return;
    load();
    myHostAccount(me.id).then(setAccount);
    referralCount(me.id).then(setJoined);
  }, [me, event?.id]);

  useEffect(() => {
    if (!me || !event?.ticketed) return;
    let active = true;
    (async () => {
      const page = await base44.entities.ReferralCode
        .filter({ owner_id: me.id, event_id: event.id }, { limit: 1 })
        .catch(() => ({ items: [] }));
      if (!active) return;
      if (page.items?.length) {
        setCode(page.items[0]);
        return;
      }
      const created = await base44.entities.ReferralCode.create({
        owner_id: me.id,
        owner_name: me.full_name || "",
        code: newReferralCode(),
        event_id: event.id,
        event_title: event.title,
      }).catch(() => null);
      if (active && created) setCode(created);
    })();
    return () => { active = false; };
  }, [me, event?.id]);

  const paid = orders.filter((o) => o.status === "paid");
  const pending = orders.filter((o) => o.status === "pending");
  const gross = paid.reduce((sum, o) => sum + (Number(o.amount) || 0), 0);
  const yourShare = paid.reduce((sum, o) => sum + (Number(o.host_share) || 0), 0);
  const link = code ? referralLink(code.code) : "";

  async function copyLink() {
    if (!link) return;
    try {
      await navigator.clipboard.writeText(link);
      toast({ title: "Referral link copied", description: "Send it to friends so they sign up through you." });
    } catch {
      toast({ title: "Copy this link", description: link });
    }
  }

  async function confirmCash(order) {
    setBusyId(order.id);
    try {
      const res = await base44.functions.invoke("confirmTicketPayment", { order_id: order.id, confirm_cash: true });
      if (res.data?.status === "paid") {
        toast({ title: "Payment confirmed", description: `${order.attendee_name}'s QR code is live.` });
        await load();
        onChanged?.();
      } else {
        toast({ title: "Not confirmed", description: res.data?.error || "Try again." });
      }
    } catch (e) {
      toast({ title: "Could not confirm", description: String(e.message || e) });
    } finally {
      setBusyId("");
    }
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm p-4 space-y-4">
      <div>
        <p className="font-bold text-gray-900">Your tickets</p>
        <div className="mt-2 grid grid-cols-3 gap-2 text-center">
          <div className="rounded-xl bg-gray-50 py-2">
            <p className="text-lg font-black" style={{ color: FB }}>{paid.length}</p>
            <p className="text-[10px] font-semibold uppercase tracking-wide text-gray-500">Sold</p>
          </div>
          <div className="rounded-xl bg-gray-50 py-2">
            <p className="text-lg font-black" style={{ color: FB }}>{money(gross)}</p>
            <p className="text-[10px] font-semibold uppercase tracking-wide text-gray-500">Collected</p>
          </div>
          <div className="rounded-xl bg-gray-50 py-2">
            <p className="text-lg font-black" style={{ color: FB }}>{money(yourShare)}</p>
            <p className="text-[10px] font-semibold uppercase tracking-wide text-gray-500">Your 75%</p>
          </div>
        </div>
      </div>

      <button
        onClick={() => setScannerOpen(true)}
        className="w-full inline-flex items-center justify-center gap-2 rounded-xl py-3 text-sm font-bold text-white"
        style={{ background: FB }}
      >
        <QrCode size={18} /> Open QR code scanner
      </button>

      {pending.length > 0 && (
        <div>
          <p className="text-sm font-bold text-gray-900">Waiting for your confirmation</p>
          <div className="mt-2 space-y-2">
            {pending.map((o) => (
              <div key={o.id} className="flex items-center gap-2 rounded-xl border border-gray-200 p-2">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-gray-900">{o.attendee_name || "Guest"}</p>
                  <p className="text-[11px] text-gray-500">
                    {money(o.amount)} · {o.payment_method === "cashapp" ? "Cash App" : "Card"}
                    {o.payment_reference ? ` · "${o.payment_reference}"` : ""}
                  </p>
                </div>
                <button
                  onClick={() => confirmCash(o)}
                  disabled={busyId === o.id}
                  className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-bold text-white"
                  style={{ background: "#16a34a", opacity: busyId === o.id ? 0.7 : 1 }}
                >
                  {busyId === o.id ? <Loader2 size={13} className="animate-spin" /> : <Check size={13} />} Paid
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="rounded-xl border border-gray-200 p-3">
        <div className="flex items-center gap-2">
          <CreditCard size={16} style={{ color: FB }} />
          <span className="text-sm font-semibold text-gray-900">Payout account</span>
        </div>
        {account ? (
          <p className="mt-1 text-xs text-gray-600">
            {account.payout_method === "cashapp"
              ? `Cash App · $${account.cash_tag}`
              : `${account.payout_method === "bank" ? "Bank account" : "Debit card"} · •••• ${String(account.account_number || "").slice(-4)}`}
          </p>
        ) : (
          <p className="mt-1 text-xs text-gray-600">Add where your 75% should be sent.</p>
        )}
        <button
          onClick={() => setPayoutOpen(true)}
          className="mt-2 rounded-full px-3 py-1.5 text-xs font-bold text-white"
          style={{ background: FB }}
        >
          {account ? "Update" : "Add payout details"}
        </button>
      </div>

      <div className="rounded-xl border border-gray-200 p-3">
        <div className="flex items-center gap-2">
          <Users size={16} style={{ color: FB }} />
          <span className="text-sm font-semibold text-gray-900">Invite friends, host free</span>
        </div>
        <p className="mt-1 text-xs text-gray-600">
          {joined >= REFERRALS_REQUIRED
            ? `Free hosting unlocked — ${joined} friends joined with your link.`
            : `${joined} of ${REFERRALS_REQUIRED} friends joined. Send your link to host ticketed events with no setup fee.`}
        </p>
        {code && (
          <>
            <p className="mt-2 break-all rounded-lg bg-gray-50 px-2 py-1.5 text-[11px] text-gray-700">{link}</p>
            <button
              onClick={copyLink}
              className="mt-2 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold text-white"
              style={{ background: FB }}
            >
              <Copy size={13} /> Copy referral link
            </button>
          </>
        )}
      </div>

      {scannerOpen && <TicketScanner event={event} onClose={() => setScannerOpen(false)} />}
      {payoutOpen && me && (
        <HostPayoutForm user={me} account={account} onSaved={setAccount} onClose={() => setPayoutOpen(false)} />
      )}
    </div>
  );
}