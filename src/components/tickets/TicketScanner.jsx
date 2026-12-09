import React, { useEffect, useRef, useState } from "react";
import { base44 } from "@/api/base44Client";
import { X, CheckCircle2, AlertTriangle, Loader2 } from "lucide-react";
import { parseTicketPayload, money } from "@/lib/ticketing";

const FB = "#2b4edb";
const REGION_ID = "sk-ticket-reader";

/** The door: the host points the camera at a guest's QR code and the app says
    whether that ticket is paid for this event. */
export default function TicketScanner({ event, onClose }) {
  const [result, setResult] = useState(null);
  const [cameraError, setCameraError] = useState("");
  const [manual, setManual] = useState("");
  const [busy, setBusy] = useState(false);
  const scannerRef = useRef(null);
  const doneRef = useRef(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { Html5Qrcode } = await import("html5-qrcode");
        if (cancelled) return;
        const scanner = new Html5Qrcode(REGION_ID, { verbose: false });
        scannerRef.current = scanner;
        await scanner.start(
          { facingMode: "environment" },
          { fps: 10, qrbox: 240 },
          (text) => {
            if (doneRef.current) return;
            doneRef.current = true;
            verify(text);
          },
          () => {}
        );
      } catch (e) {
        if (!cancelled) setCameraError("Camera unavailable — type the code from their ticket instead.");
      }
    })();
    return () => {
      cancelled = true;
      const scanner = scannerRef.current;
      scannerRef.current = null;
      if (scanner) {
        scanner.stop().then(() => scanner.clear()).catch(() => {});
      }
    };
  }, []);

  async function verify(raw) {
    const token = parseTicketPayload(raw);
    if (!token) {
      setResult({ ok: false, message: "That isn't a Social Kingdom ticket." });
      return;
    }
    setBusy(true);
    try {
      const page = await base44.entities.TicketOrder.filter({ qr_token: token }, { limit: 1 });
      const order = page.items?.[0];
      if (!order) {
        setResult({ ok: false, message: "No ticket matches that code." });
        return;
      }
      if (order.event_id !== event.id) {
        setResult({ ok: false, message: "This ticket is for a different event." });
        return;
      }
      if (order.status !== "paid") {
        setResult({ ok: false, message: `${order.attendee_name || "This guest"} hasn't paid yet.` });
        return;
      }
      if (order.checked_in) {
        setResult({ ok: true, already: true, order, message: `${order.attendee_name} already checked in.` });
        return;
      }
      const updated = await base44.entities.TicketOrder.update(order.id, {
        checked_in: true,
        checked_in_at: new Date().toISOString(),
      });
      setResult({ ok: true, order: { ...order, ...updated }, message: `${order.attendee_name} is checked in.` });
    } catch (e) {
      setResult({ ok: false, message: String(e.message || e) });
    } finally {
      setBusy(false);
    }
  }

  function scanAgain() {
    doneRef.current = false;
    setResult(null);
    setManual("");
  }

  return (
    <div className="fixed inset-0 z-[950] bg-black/75 flex items-center justify-center p-4">
      <div className="w-full max-w-sm rounded-2xl bg-white overflow-hidden shadow-xl">
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
          <p className="font-bold text-gray-900">Scan tickets</p>
          <button onClick={onClose} aria-label="Close">
            <X size={20} className="text-gray-500" />
          </button>
        </div>

        <div className="p-4 space-y-3">
          <p className="text-xs text-gray-500">{event.title}</p>

          {result ? (
            <div
              className="rounded-xl border p-4 text-center"
              style={{
                borderColor: result.ok ? "#86efac" : "#fecaca",
                background: result.ok ? "#f0fdf4" : "#fef2f2",
              }}
            >
              {result.ok ? (
                <CheckCircle2 size={34} className="mx-auto text-green-600" />
              ) : (
                <AlertTriangle size={34} className="mx-auto text-red-600" />
              )}
              <p className="mt-2 text-sm font-bold" style={{ color: result.ok ? "#166534" : "#991b1b" }}>
                {result.ok ? (result.already ? "Already used" : "Valid ticket") : "Not valid"}
              </p>
              <p className="mt-1 text-xs text-gray-700">{result.message}</p>
              {result.order && (
                <p className="mt-1 text-xs text-gray-500">
                  {result.order.attendee_name} · {money(result.order.amount)} paid
                </p>
              )}
              <button
                onClick={scanAgain}
                className="mt-3 rounded-xl px-4 py-2 text-xs font-bold text-white"
                style={{ background: FB }}
              >
                Scan next
              </button>
            </div>
          ) : (
            <>
              <div id={REGION_ID} className="w-full rounded-xl overflow-hidden bg-black/90 min-h-[220px]" />
              {busy && (
                <p className="flex items-center justify-center gap-2 text-xs text-gray-500">
                  <Loader2 size={14} className="animate-spin" /> Checking ticket…
                </p>
              )}
              {cameraError && <p className="text-xs text-amber-700">{cameraError}</p>}
              <div className="flex gap-2">
                <input
                  value={manual}
                  onChange={(e) => setManual(e.target.value)}
                  placeholder="Or type the ticket code"
                  className="flex-1 rounded-xl border border-gray-200 px-3 py-2 text-sm"
                />
                <button
                  onClick={() => verify(manual)}
                  disabled={!manual.trim() || busy}
                  className="rounded-xl px-3 py-2 text-xs font-bold text-white"
                  style={{ background: FB, opacity: !manual.trim() || busy ? 0.6 : 1 }}
                >
                  Check
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}