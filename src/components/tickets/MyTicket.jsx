import React, { useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { QrCode, X, Clock, CheckCircle2 } from "lucide-react";
import { money, ticketPayload } from "@/lib/ticketing";

const FB = "#2b4edb";

/** The guest's own ticket, at the bottom of the event page: the QR code only
    exists once the cover charge has actually been paid. */
export default function MyTicket({ event, order }) {
  const [open, setOpen] = useState(false);

  if (!order) return null;

  if (order.status !== "paid") {
    return (
      <div className="bg-white rounded-2xl shadow-sm p-4">
        <div className="flex items-center gap-2">
          <Clock size={16} className="text-amber-600" />
          <p className="font-bold text-gray-900">Ticket awaiting payment</p>
        </div>
        <p className="mt-1 text-xs text-gray-500">
          {order.payment_method === "cashapp"
            ? "The host is confirming your Cash App payment. Your QR code unlocks the moment they do."
            : "Your payment is still processing. Pull down to refresh in a moment."}
        </p>
        <p className="mt-2 text-sm font-semibold" style={{ color: FB }}>{money(order.amount)}</p>
      </div>
    );
  }

  return (
    <>
      <div className="bg-white rounded-2xl shadow-sm p-4">
        <div className="flex items-center gap-2">
          <CheckCircle2 size={16} className="text-green-600" />
          <p className="font-bold text-gray-900">Your ticket is paid</p>
        </div>
        <p className="mt-1 text-xs text-gray-500">
          {event?.title} · {money(order.amount)} · {order.checked_in ? "Checked in at the door" : "Show this at the door"}
        </p>
        <button
          onClick={() => setOpen(true)}
          className="mt-3 w-full inline-flex items-center justify-center gap-2 rounded-xl py-3.5 text-sm font-bold text-white"
          style={{ background: FB }}
        >
          <QrCode size={18} /> Show my QR code
        </button>
      </div>

      {open && (
        <div className="fixed inset-0 z-[950] bg-black/70 flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-5 text-center shadow-xl">
            <div className="flex justify-end">
              <button onClick={() => setOpen(false)} aria-label="Close">
                <X size={20} className="text-gray-500" />
              </button>
            </div>
            <p className="text-sm font-bold text-gray-900">{event?.title}</p>
            <p className="mt-0.5 text-xs text-gray-500">{order.attendee_name}</p>
            <div className="mt-4 flex justify-center">
              <QRCodeSVG value={ticketPayload(order)} size={220} includeMargin />
            </div>
            <p className="mt-4 text-xs text-gray-500">
              Let the host scan this at the door. It only works for this event.
            </p>
          </div>
        </div>
      )}
    </>
  );
}