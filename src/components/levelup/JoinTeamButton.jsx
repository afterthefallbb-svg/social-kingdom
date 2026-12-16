import React, { useState } from "react";
import { base44 } from "@/api/base44Client";

/* Join a team: an open team puts you straight on the roster, an applying team
   takes your request to the captain, and an invite-only team says so. */
export default function JoinTeamButton({ team, me, existing, onJoined }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const join = async () => {
    if (!me) {
      base44.auth.redirectToLogin(window.location.href);
      return;
    }
    setBusy(true);
    setError("");
    try {
      const result = await base44.functions.invoke("levelUpTeam", { action: "join", teamId: team.id });
      if (result.data.error) throw new Error(result.data.error);
      window.base44NativeBridge?.haptics?.notification("success");
      onJoined?.();
    } catch (failure) {
      setError(failure.response?.data?.error || failure.message || "That did not go through. Try again.");
      window.base44NativeBridge?.haptics?.notification("error");
    } finally {
      setBusy(false);
    }
  };

  if (existing?.status === "accepted") {
    return <p className="rounded-full bg-primary/15 py-2.5 text-center text-[13px] font-bold text-primary">You are on this roster</p>;
  }
  if (existing?.status === "pending") {
    return <p className="rounded-full bg-muted py-2.5 text-center text-[13px] font-bold text-foreground">Application sent · waiting on the captain</p>;
  }
  if (team.join_policy === "invite") {
    return <p className="rounded-full bg-muted py-2.5 text-center text-[13px] font-bold text-muted-foreground">Invite only</p>;
  }

  return (
    <>
      <button
        type="button"
        onClick={join}
        disabled={busy}
        className="w-full rounded-full bg-primary py-2.5 text-[13px] font-bold text-primary-foreground shadow-sm disabled:opacity-60"
      >
        {busy ? "Sending…" : !me ? "Sign in to join" : team.join_policy === "open" ? "Open join" : "Apply to join"}
      </button>
      {error && <p className="mt-1.5 text-[11.5px] font-semibold text-destructive">{error}</p>}
    </>
  );
}