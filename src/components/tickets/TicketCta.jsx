import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Ticket, Clock, CheckCircle2 } from "lucide-react";
import TicketCheckout from "@/components/tickets/TicketCheckout";
import { money } from "@/lib/ticketing";

const FB = "#2b4edb";

/** The attendance action for a ticketed gathering: pay the cover charge first,
    then the ticket is what gets you in. */
export default function TicketCta({ event, me, order, onChanged }) {
  const [open, setOpen] = useState(false);
  const [hostAccount, setHostAccount] = useState(null);
  const [loading, setLoading] = useState(false);

  async function openCheckout() {
    setLoading(true);
    try {
      // Only the host's Cash App tag is exposed, never their payout details.
      const res = await base44.functions
        .invoke("getHostCashTag", { event_id: event.id })
        .catch(() => null);
      const tag = res?.data?.cash_tag || "";
      setHostAccount(tag ? { cash_tag: tag } : null);
      setOpen(true);
    } finally {
      setLoading(false);
    }
  }

  if (!me) {
    return (
      <button
        onClick={() => base44.auth.redirectToLogin(window.location.href)}
        className="mt-3 w-full inline-flex items-center justify-center gap-2 rounded-xl py-4 text-base font-bold text-white shadow-md"
        style={{ background: FB }}
      >
        <Ticket size={20} /> Sign in to get a ticket
      </button>
    );
  }

  if (order?.status === "paid") {
    return (
      <div className="mt-3 w-full rounded-xl py-3 px-4 text-sm font-semibold border flex items-center justify-center gap-2"
        style={{ borderColor: "#86efac", color: "#166534", background: "#f0fdf4" }}>
        <CheckCircle2 size={16} /> Ticket paid — your QR code is below
      </div>
    );
  }

  if (order) {
    return (
      <div className="mt-3 w-full rounded-xl py-3 px-4 text-sm font-semibold border flex items-center justify-center gap-2"
        style={{ borderColor: "#fcd34d", color: "#92400e", background: "#fffbeb" }}>
        <Clock size={16} /> Payment submitted — waiting for the host
      </div>
    );
  }

  return (
    <>
      <button
        onClick={openCheckout}
        disabled={loading}
        className="mt-3 w-full inline-flex items-center justify-center gap-2 rounded-xl py-4 text-base font-bold text-white shadow-md"
        style={{ background: FB, opacity: loading ? 0.75 : 1 }}
      >
        <Ticket size={20} /> Request attendance · Pay {money(event.ticket_price)}
      </button>
      {open && (
        <TicketCheckout
          event={event}
          me={me}
          hostAccount={hostAccount}
          onClose={() => setOpen(false)}
          onCreated={() => onChanged?.()}
        />
      )}
    </>
  );
}