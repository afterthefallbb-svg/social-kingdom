import React, { useState } from "react";
import { useInfiniteQuery, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";

export default function TeamApplications({ teamId, onReviewed }) {
  const client = useQueryClient();
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const query = useInfiniteQuery({ queryKey: ["team-applications", teamId], initialPageParam: null, queryFn: ({ pageParam }) => base44.entities.TeamMember.filter({ team_id: teamId, status: "pending" }, { limit: 20, sort: "created_date", ...(pageParam ? { cursor: pageParam } : {}) }), getNextPageParam: page => page.has_more ? page.next_cursor : undefined });
  async function review(memberId, decision) {
    setBusy(memberId); setError("");
    try {
      const result = await base44.functions.invoke("levelUpTeam", { action: "review", teamId, memberId, decision });
      if (result.data.error) throw new Error(result.data.error);
      await client.invalidateQueries({ queryKey: ["team-applications", teamId] }); await onReviewed();
      window.base44NativeBridge?.haptics?.notification("success");
    } catch (failure) { setError(failure.response?.data?.error || failure.message || "Could not review this application."); } finally { setBusy(""); }
  }
  if (query.error) throw query.error;
  return <section className="lu-panel mt-5 space-y-3"><h2 className="text-lg font-bold">Captain's desk · Applications</h2>
    {query.isLoading && <p role="status" className="text-sm text-muted-foreground">Loading applications…</p>}
    {query.data?.pages.flatMap(page => page.items).map(member => <div key={member.id} className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3"><span className="text-sm font-medium">{member.user_name}</span><div className="flex gap-2"><button className="lu-button lu-button-primary" disabled={!!busy} onClick={() => review(member.id, "accept")}>{busy === member.id ? "Saving…" : "Accept"}</button><button className="lu-button" disabled={!!busy} onClick={() => review(member.id, "decline")}>Decline</button></div></div>)}
    {!query.isLoading && !query.data?.pages[0]?.items.length && <p className="text-sm text-muted-foreground">No pending applications.</p>}
    {query.hasNextPage && <button className="lu-button" disabled={query.isFetchingNextPage} onClick={() => query.fetchNextPage()}>More applications</button>}
    {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
  </section>;
}