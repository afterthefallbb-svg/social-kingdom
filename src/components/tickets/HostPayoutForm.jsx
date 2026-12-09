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

const digits = (v) => String(v || "").replace(/\D/g, "");
const formatCard = (v) => digits(v).slice(0, 16).replace(/(.{4})/g, "$1 ").trim();
const formatExp = (v) => {
  const d = digits(v).slice(0, 4);
  return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
};

/** Where a host's ticket money should be sent. */
export default function HostPayoutForm({ user, account, onSaved, onClose }) {
  const [method, setMethod] = useState(account?.payout_method || "bank");
  const [holder, setHolder] = useState(account?.account_holder || user?.full_name || "");
  const [routing, setRouting] = useState(account?.routing_number || "");
  const [number, setNumber] = useState(account?.account_number || "");
  const [card, setCard] = useState(account?.card_number ? formatCard(account.card_number) : "");
  const [exp, setExp] = useState(account?.card_exp || "");
  const [cvc, setCvc] = useState(account?.card_cvc || "");
  const [zip, setZip] = useState(account?.card_zip || "");
  const [tag, setTag] = useState(account?.cash_tag || "");
  const [saving, setSaving] = useState(false);

  const isBank = method === "bank";
  const isCard = method === "debit_card";
  const isCash = method === "cashapp";

  async function save() {
    if (isCash && !tag.trim()) {
      toast({ title: "Add your Cash App tag" });
      return;
    }
    if (isBank && (!routing.trim() || !number.trim())) {
      toast({ title: "Add your routing and account number" });
      return;
    }
    if (isCard) {
      if (digits(card).length < 12) {
        toast({ title: "Add your debit card number" });
        return;
      }
      if (digits(exp).length !== 4) {
        toast({ title: "Add the card's expiration date" });
        return;
      }
      if (digits(cvc).length < 3) {
        toast({ title: "Add the card's security code" });
        return;
      }
      if (digits(zip).length < 5) {
        toast({ title: "Add the card's billing ZIP code" });
        return;
      }
    }
    setSaving(true);
    try {
      const data = {
        user_id: user.id,
        display_name: holder.trim() || user.full_name || "",
        payout_method: method,
        account_holder: holder.trim(),
        routing_number: isBank ? digits(routing) : "",
        account_number: isBank ? digits(number) : "",
        card_number: isCard ? digits(card) : "",
        card_exp: isCard ? exp.trim() : "",
        card_cvc: isCard ? digits(cvc) : "",
        card_zip: isCard ? digits(zip).slice(0, 5) : "",
        cash_tag: isCash ? tag.trim().replace(/^\$/, "") : "",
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

          {isCash ? (
            <div>
              <label className="text-sm font-semibold text-gray-700">Cash App tag</label>
              <Input value={tag} onChange={(e) => setTag(e.target.value)} className="mt-1.5" placeholder="$yourtag" />
              <p className="mt-1 text-xs text-gray-500">Guests can pay you here and the ticket unlocks when you confirm it.</p>
            </div>
          ) : (
            <>
              <div>
                <label className="text-sm font-semibold text-gray-700">
                  {isCard ? "Name on the card" : "Name on the account"}
                </label>
                <Input value={holder} onChange={(e) => setHolder(e.target.value)} className="mt-1.5" placeholder="Full name" />
              </div>

              {isBank ? (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-sm font-semibold text-gray-700">Routing number</label>
                    <Input
                      value={routing}
                      onChange={(e) => setRouting(e.target.value)}
                      className="mt-1.5"
                      inputMode="numeric"
                      placeholder="9 digits"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-gray-700">Account number</label>
                    <Input
                      value={number}
                      onChange={(e) => setNumber(e.target.value)}
                      className="mt-1.5"
                      inputMode="numeric"
                      placeholder="Account"
                    />
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <div>
                    <label className="text-sm font-semibold text-gray-700">Debit card number</label>
                    <Input
                      value={card}
                      onChange={(e) => setCard(formatCard(e.target.value))}
                      className="mt-1.5"
                      inputMode="numeric"
                      autoComplete="cc-number"
                      maxLength={19}
                      placeholder="1234 5678 9012 3456"
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="text-sm font-semibold text-gray-700">Expires</label>
                      <Input
                        value={exp}
                        onChange={(e) => setExp(formatExp(e.target.value))}
                        className="mt-1.5"
                        inputMode="numeric"
                        autoComplete="cc-exp"
                        maxLength={5}
                        placeholder="MM/YY"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-semibold text-gray-700">Security code</label>
                      <Input
                        value={cvc}
                        onChange={(e) => setCvc(digits(e.target.value).slice(0, 4))}
                        className="mt-1.5"
                        inputMode="numeric"
                        autoComplete="cc-csc"
                        maxLength={4}
                        placeholder="CVC"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-semibold text-gray-700">Billing ZIP</label>
                      <Input
                        value={zip}
                        onChange={(e) => setZip(digits(e.target.value).slice(0, 5))}
                        className="mt-1.5"
                        inputMode="numeric"
                        autoComplete="postal-code"
                        maxLength={5}
                        placeholder="ZIP"
                      />
                    </div>
                  </div>
                </div>
              )}
            </>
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