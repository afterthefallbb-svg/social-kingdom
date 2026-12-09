import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Input } from "@/components/ui/input";
import { X, Loader2 } from "lucide-react";
import { toast } from "@/components/ui/use-toast";

const FB = "#2b4edb";

const METHODS = [
  { id: "bank", label: "Bank account" },
  { id: "debit_card", label: "Debit card" },
  { id: "cashapp", label: "Cash App" },
];

/** Where a host's ticket money should be sent. */
export default function HostPayoutForm({ user, account, onSaved, onClose }) {
  const [method, setMethod] = useState(account?.payout_method || "bank");
  const [holder, setHolder] = useState(account?.account_holder || user?.full_name || "");
  const [routing, setRouting] = useState(account?.routing_number || "");
  const [number, setNumber] = useState(account?.account_number || "");
  const [tag, setTag] = useState(account?.cash_tag || "");
  const [saving, setSaving] = useState(false);

  async function save() {
    if (method === "cashapp" && !tag.trim()) {
      toast({ title: "Add your Cash App tag" });
      return;
    }
    if (method !== "cashapp" && (!routing.trim() || !number.trim())) {
      toast({ title: "Add your routing and account number" });
      return;
    }
    setSaving(true);
    try {
      const data = {
        user_id: user.id,
        display_name: holder.trim() || user.full_name || "",
        payout_method: method,
        account_holder: holder.trim(),
        routing_number: method === "cashapp" ? "" : routing.trim(),
        account_number: method === "cashapp" ? "" : number.trim(),
        cash_tag: method === "cashapp" ? tag.trim().replace(/^\$/, "") : "",
        contact_email: user.email || "",
      };
      const saved = account
        ? await base44.entities.HostAccount.update(account.id, data)
        : await base44.entities.HostAccount.create(data);
      onSaved?.(saved);
      toast({ title: "Payout details saved" });
      onClose?.();
    } catch (e) {
      toast({ title: "Could not save", description: String(e.message || e) });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[900] bg-black/60 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="w-full sm:max-w-md bg-white rounded-t-2xl sm:rounded-2xl shadow-xl max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
          <p className="font-bold text-gray-900">Where your ticket money goes</p>
          <button onClick={onClose} aria-label="Close" className="p-1">
            <X size={20} className="text-gray-500" />
          </button>
        </div>

        <div className="p-4 space-y-4">
          <div className="grid grid-cols-3 gap-2">
            {METHODS.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setMethod(m.id)}
                className="rounded-xl border px-2 py-2.5 text-xs font-bold"
                style={{
                  borderColor: method === m.id ? FB : "#e5e7eb",
                  color: method === m.id ? FB : "#374151",
                  background: method === m.id ? "#eef2ff" : "#ffffff",
                }}
              >
                {m.label}
              </button>
            ))}
          </div>

          <div>
            <label className="text-sm font-semibold text-gray-700">Name on the account</label>
            <Input value={holder} onChange={(e) => setHolder(e.target.value)} className="mt-1.5" placeholder="Full name" />
          </div>

          {method === "cashapp" ? (
            <div>
              <label className="text-sm font-semibold text-gray-700">Cash App tag</label>
              <Input value={tag} onChange={(e) => setTag(e.target.value)} className="mt-1.5" placeholder="$yourtag" />
              <p className="mt-1 text-xs text-gray-500">Guests can pay you here and the ticket unlocks when you confirm it.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm font-semibold text-gray-700">Routing number</label>
                <Input value={routing} onChange={(e) => setRouting(e.target.value)} className="mt-1.5" inputMode="numeric" placeholder="9 digits" />
              </div>
              <div>
                <label className="text-sm font-semibold text-gray-700">Account number</label>
                <Input value={number} onChange={(e) => setNumber(e.target.value)} className="mt-1.5" inputMode="numeric" placeholder="Account" />
              </div>
            </div>
          )}

          <p className="text-xs text-gray-500">
            Card payments collect into Social Kingdom first; your 75% share is sent to this account.
          </p>

          <button
            onClick={save}
            disabled={saving}
            className="w-full rounded-xl py-3 text-sm font-bold text-white flex items-center justify-center gap-2"
            style={{ background: FB, opacity: saving ? 0.7 : 1 }}
          >
            {saving && <Loader2 size={16} className="animate-spin" />} Save payout details
          </button>
        </div>
      </div>
    </div>
  );
}