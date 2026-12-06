import React from "react";
import { BadgeCheck } from "lucide-react";
import useVerified from "@/hooks/useVerified";
import { isVerifiedUser } from "@/lib/verified";

/* The verified seal beside the header avatar: the check mark with "Verified"
   under it, shown only to people who completed selfie verification. */
export default function VerifiedSeal({ user }) {
  const snapshot = useVerified();
  const verified = user?.selfie_verified === true || isVerifiedUser(snapshot, { id: user?.id });
  if (!verified) return null;

  return (
    <span className="kingdom-verify-seal" title="Verified">
      <BadgeCheck size={16} aria-hidden="true" />
      <span>Verified</span>
    </span>
  );
}