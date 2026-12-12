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
        <Clock size={16} /> Payment processing — your QR code unlocks as soon as it clears
      </div>
    );
  }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="mt-3 w-full inline-flex items-center justify-center gap-2 rounded-xl py-4 text-base font-bold text-white shadow-md"
        style={{ background: FB }}
      >
        <Ticket size={20} /> Request attendance · Pay {money(event.ticket_price)}
      </button>
      {open && (
        <TicketCheckout event={event} onClose={() => setOpen(false)} />
      )}
    </>
  );
}