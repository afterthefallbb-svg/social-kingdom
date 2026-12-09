import React, { useEffect, useState } from "react";
import { Copy, Check, Users } from "lucide-react";
import { toast } from "@/components/ui/use-toast";
import { myReferralCode, referralLink, referralCount, REFERRALS_REQUIRED } from "@/lib/ticketing";

const FB = "#2b4edb";

/** The host's own invite link, ready to copy, with how many friends it has brought. */
export default function ReferralLinkCard({ me }) {
  const [code, setCode] = useState(null);
  const [joined, setJoined] = useState(0);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!me?.id) return;
    let active = true;
    (async () => {
      const [found, count] = await Promise.all([myReferralCode(me), referralCount(me.id)]);
      if (!active) return;
      setCode(found);
      setJoined(count);
    })();
    return () => { active = false; };
  }, [me?.id]);

  const link = code ? referralLink(code.code) : "";

  async function copy() {
    if (!link) return;
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      toast({ title: "Referral link copied", description: "Send it to friends so they sign up through you." });
    } catch {
      toast({ title: "Copy this link", description: link });
    }
  }

  return (
    <div className="rounded-xl border border-gray-200 p-3">
      <div className="flex items-center gap-2">
        <Users size={16} style={{ color: FB }} />
        <span className="text-sm font-semibold text-gray-900">Your referral link</span>
      </div>
      <p className="mt-1 text-xs text-gray-600">
        {joined >= REFERRALS_REQUIRED
          ? `Free hosting unlocked — ${joined} friends joined with your link.`
          : `${joined} of ${REFERRALS_REQUIRED} friends joined. ${REFERRALS_REQUIRED} unlocks hosting with no setup fee.`}
      </p>
      {link ? (
        <>
          <p className="mt-2 break-all rounded-lg bg-gray-50 px-2 py-1.5 text-[11px] text-gray-700">{link}</p>
          <button
            type="button"
            onClick={copy}
            className="mt-2 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold text-white"
            style={{ background: FB }}
          >
            {copied ? <Check size={13} /> : <Copy size={13} />} {copied ? "Copied" : "Copy referral link"}
          </button>
        </>
      ) : (
        <p className="mt-2 text-[11px] text-gray-400">Creating your link…</p>
      )}
    </div>
  );
}