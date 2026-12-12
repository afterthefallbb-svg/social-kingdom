import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { X, CreditCard, Loader2 } from "lucide-react";
import { toast } from "@/components/ui/use-toast";
import { money, splitTicket } from "@/lib/ticketing";

const FB = "#2b4edb";

/** Paying the cover charge: a debit or credit card through the app's secure
    checkout. The payment provider confirms the money, so the ticket's QR code
    unlocks the moment the charge clears. */
export default function TicketCheckout({ event, onClose }) {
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

          <div className="rounded-xl border px-3 py-2.5 text-xs font-bold flex items-center gap-1.5"
            style={{ borderColor: FB, color: FB, background: "#eef2ff" }}>
            <CreditCard size={15} /> Debit or credit card
          </div>

          <p className="text-xs text-gray-500">
            You'll finish the payment on Social Kingdom's secure checkout, then come straight back here.
            Your QR code appears the moment the card goes through.
          </p>

          <button
            onClick={payByCard}
            disabled={busy}
            className="w-full rounded-xl py-3.5 text-sm font-bold text-white flex items-center justify-center gap-2"
            style={{ background: FB, opacity: busy ? 0.7 : 1 }}
          >
            {busy && <Loader2 size={16} className="animate-spin" />} Pay {money(split.amount)} by card
          </button>

          <p className="text-[11px] leading-relaxed text-gray-500">
            The host receives {money(split.host)} and Social Kingdom keeps {money(split.platform)} of each ticket.
          </p>
        </div>
      </div>
    </div>
  );
}