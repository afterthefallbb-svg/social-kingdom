import React, { useEffect, useState } from "react";
import { HandCoins, Gift, CreditCard, Sparkles } from "lucide-react";
import { Input } from "@/components/ui/input";
import HostPayoutForm from "@/components/tickets/HostPayoutForm";
import { money, splitTicket, myHostAccount, referralCount, SETUP_FEE, REFERRALS_REQUIRED } from "@/lib/ticketing";

const FB = "#2b4edb";

/** The first choice when someone creates a gathering: free, or earning money
    from a cover charge. */
export default function TicketSetup({ me, ticketed, price, onTicketed, onPrice }) {
  const [account, setAccount] = useState(null);
  const [joined, setJoined] = useState(0);
  const [payoutOpen, setPayoutOpen] = useState(false);

  useEffect(() => {
    if (!me) return;
    myHostAccount(me.id).then(setAccount);
    referralCount(me.id).then(setJoined);
  }, [me]);

  const split = splitTicket(price);
  const freeHosting = joined >= REFERRALS_REQUIRED;

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-4">
      <p className="text-sm font-bold text-gray-900">Earn money at this gathering</p>
      <p className="mt-1 text-xs text-gray-500">Charge a cover charge and get paid for every guest who comes.</p>

      <div className="mt-3 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => onTicketed(false)}
          className="rounded-xl border px-3 py-3 text-xs font-bold flex flex-col items-center gap-1"
          style={{
            borderColor: !ticketed ? FB : "#e5e7eb",
            color: !ticketed ? FB : "#374151",
            background: !ticketed ? "#eef2ff" : "#ffffff",
          }}
        >
          <Gift size={16} /> Free gathering
        </button>
        <button
          type="button"
          onClick={() => onTicketed(true)}
          className="rounded-xl border px-3 py-3 text-xs font-bold flex flex-col items-center gap-1"
          style={{
            borderColor: ticketed ? FB : "#e5e7eb",
            color: ticketed ? FB : "#374151",
            background: ticketed ? "#eef2ff" : "#ffffff",
          }}
        >
          <HandCoins size={16} /> Sell tickets
        </button>
      </div>

      {ticketed && (
        <div className="mt-4 space-y-3">
          <div>
            <label className="text-sm font-semibold text-gray-700">Cover charge per guest</label>
            <div className="mt-1.5 flex items-center gap-2">
              <span className="text-lg font-bold text-gray-900">$</span>
              <Input
                type="number"
                inputMode="decimal"
                min="1"
                step="1"
                value={price}
                onChange={(e) => onPrice(e.target.value)}
                className="max-w-[120px]"
              />
            </div>
          </div>

          <div className="rounded-xl bg-gray-50 p-3 text-xs text-gray-700 space-y-1">
            <div className="flex justify-between"><span>Guest pays</span><span className="font-bold">{money(split.amount)}</span></div>
            <div className="flex justify-between"><span>You receive</span><span className="font-bold" style={{ color: FB }}>{money(split.host)}</span></div>
            <div className="flex justify-between"><span>Social Kingdom fee (25%)</span><span>{money(split.platform)}</span></div>
            <div className="flex justify-between border-t border-gray-200 pt-1">
              <span>Setup fee</span>
              <span className="font-bold">{freeHosting ? "Free" : money(SETUP_FEE)}</span>
            </div>
          </div>

          <div className="rounded-xl border border-gray-200 p-3">
            <div className="flex items-center gap-2">
              <CreditCard size={16} style={{ color: FB }} />
              <span className="text-sm font-semibold text-gray-900">Where your money goes</span>
            </div>
            {account ? (
              <p className="mt-1 text-xs text-gray-600">
                {account.payout_method === "cashapp"
                  ? `Cash App · $${account.cash_tag}`
                  : `${account.payout_method === "bank" ? "Bank account" : "Debit card"} · •••• ${String(account.account_number || "").slice(-4)}`}
              </p>
            ) : (
              <p className="mt-1 text-xs text-gray-600">Add the account or card that should receive your ticket money.</p>
            )}
            <button
              type="button"
              onClick={() => setPayoutOpen(true)}
              className="mt-2 rounded-full px-3 py-1.5 text-xs font-bold text-white"
              style={{ background: FB }}
            >
              {account ? "Update payout details" : "Add payout details"}
            </button>
          </div>

          <p className="flex items-start gap-1.5 text-xs text-gray-500">
            <Sparkles size={14} className="mt-0.5 shrink-0" style={{ color: FB }} />
            {freeHosting
              ? `You've invited ${joined} friends — hosting ticketed events is free for you.`
              : `Invite ${REFERRALS_REQUIRED} friends with your referral link to host ticketed events with no setup fee.`}
          </p>
        </div>
      )}

      {payoutOpen && me && (
        <HostPayoutForm user={me} account={account} onSaved={setAccount} onClose={() => setPayoutOpen(false)} />
      )}
    </div>
  );
}