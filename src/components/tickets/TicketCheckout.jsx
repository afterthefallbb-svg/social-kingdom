import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { X, CreditCard, Wallet, Loader2 } from "lucide-react";
import { toast } from "@/components/ui/use-toast";
import { money, splitTicket, newQrToken } from "@/lib/ticketing";

const FB = "#2b4edb";

/** Paying the cover charge: card through the app's checkout, or Cash App to
    the host, which the host confirms. */
export default function TicketCheckout({ event, me, hostAccount, onClose, onCreated }) {
  const [method, setMethod] = useState("card");
  const [reference, setReference] = useState("");
  const [busy, setBusy] = useState(false);
  const split = splitTicket(event.ticket_price);

  async function payByCard() {
    // The checkout page refuses to load in a frame, so open the tab first.
    const framed = window.self !== window.top;
    const tab = framed ? window.open("", "_blank") : null;
    if (framed && !tab) {
      toast({ title: "Allow popups to continue to checkout" });
      return;
    }
    setBusy(true);
    try {
      const res = await base44.functions.invoke("create-checkout", { event_id: event.id });
      const url = res.data?.redirectUrl;
      if (!url) throw new Error(res.data?.error || "Could not start checkout");
      if (tab) {
        tab.opener = null;
        tab.location.replace(url);
      } else {
        window.location.assign(url);
      }
    } catch (e) {
      tab?.close();
      setBusy(false);
      toast({ title: "Could not start checkout", description: String(e.message || e) });
    }
  }

  async function payByCashApp() {
    if (!reference.trim()) {
      toast({ title: "Add your Cash App confirmation" });
      return;
    }
    setBusy(true);
    try {
      const order = await base44.entities.TicketOrder.create({
        event_id: event.id,
        event_title: event.title,
        host_id: event.created_by_id || "",
        host_name: event.host_name || "",
        attendee_id: me.id,
        attendee_name: me.full_name || "",
        attendee_avatar: me.avatar_url || "",
        attendee_email: me.email || "",
        amount: split.amount,
        platform_fee: split.platform,
        host_share: split.host,
        status: "pending",
        payment_method: "cashapp",
        payment_reference: reference.trim(),
        qr_token: newQrToken(),
        checked_in: false,
      });
      const existing = await base44.entities.Attendance
        .filter({ event_id: event.id, user_id: me.id }, { limit: 1 })
        .catch(() => ({ items: [] }));
      if (!existing.items?.length) {
        await base44.entities.Attendance.create({
          event_id: event.id,
          user_id: me.id,
          user_name: me.full_name,
          user_avatar: me.avatar_url,
          user_city: me.location,
          status: "interested",
        }).catch(() => {});
      }
      await base44.entities.Notification.create({
        user_id: event.created_by_id,
        type: "system",
        title: "Cash App ticket to confirm",
        body: `${me.full_name || "A guest"} says they paid ${money(split.amount)} for "${event.title}".`,
        target_type: "event",
        target_id: event.id,
      }).catch(() => {});
      onCreated?.(order);
      toast({
        title: "Sent to the host",
        description: "Your QR code unlocks as soon as the host confirms your payment.",
      });
      onClose?.();
    } catch (e) {
      toast({ title: "Could not send", description: String(e.message || e) });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[900] bg-black/60 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="w-full sm:max-w-md bg-white rounded-t-2xl sm:rounded-2xl shadow-xl max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
          <p className="font-bold text-gray-900">Get your ticket</p>
          <button onClick={onClose} aria-label="Close" className="p-1">
            <X size={20} className="text-gray-500" />
          </button>
        </div>

        <div className="p-4 space-y-4">
          <div className="rounded-xl bg-gray-50 p-3 text-sm">
            <p className="font-semibold text-gray-900">{event.title}</p>
            <div className="mt-2 flex items-end justify-between">
              <span className="text-xs text-gray-500">Cover charge</span>
              <span className="text-2xl font-black" style={{ color: FB }}>{money(split.amount)}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setMethod("card")}
              className="rounded-xl border px-3 py-2.5 text-xs font-bold flex items-center justify-center gap-1.5"
              style={{
                borderColor: method === "card" ? FB : "#e5e7eb",
                color: method === "card" ? FB : "#374151",
                background: method === "card" ? "#eef2ff" : "#ffffff",
              }}
            >
              <CreditCard size={15} /> Debit or credit
            </button>
            <button
              type="button"
              onClick={() => setMethod("cashapp")}
              className="rounded-xl border px-3 py-2.5 text-xs font-bold flex items-center justify-center gap-1.5"
              style={{
                borderColor: method === "cashapp" ? FB : "#e5e7eb",
                color: method === "cashapp" ? FB : "#374151",
                background: method === "cashapp" ? "#eef2ff" : "#ffffff",
              }}
            >
              <Wallet size={15} /> Cash App
            </button>
          </div>

          {method === "card" ? (
            <div className="space-y-3">
              <p className="text-xs text-gray-500">
                You'll finish the payment on Social Kingdom's secure checkout, then come straight back here.
              </p>
              <button
                onClick={payByCard}
                disabled={busy}
                className="w-full rounded-xl py-3.5 text-sm font-bold text-white flex items-center justify-center gap-2"
                style={{ background: FB, opacity: busy ? 0.7 : 1 }}
              >
                {busy && <Loader2 size={16} className="animate-spin" />} Pay {money(split.amount)} by card
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {hostAccount?.cash_tag ? (
                <>
                  <p className="text-sm text-gray-700">
                    Send {money(split.amount)} to <span className="font-bold">${hostAccount.cash_tag}</span> on Cash App,
                    then enter the confirmation note you left so the host can match it.
                  </p>
                  <input
                    value={reference}
                    onChange={(e) => setReference(e.target.value)}
                    placeholder="e.g. your name or the note you sent"
                    className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm"
                  />
                  <button
                    onClick={payByCashApp}
                    disabled={busy}
                    className="w-full rounded-xl py-3.5 text-sm font-bold text-white flex items-center justify-center gap-2"
                    style={{ background: FB, opacity: busy ? 0.7 : 1 }}
                  >
                    {busy && <Loader2 size={16} className="animate-spin" />} I've sent it — notify the host
                  </button>
                </>
              ) : (
                <p className="text-sm text-gray-600">
                  This host hasn't set up Cash App yet. Pay by card instead.
                </p>
              )}
            </div>
          )}

          <p className="text-[11px] leading-relaxed text-gray-500">
            The host receives {money(split.host)} and Social Kingdom keeps {money(split.platform)} of each ticket.
          </p>
        </div>
      </div>
    </div>
  );
}