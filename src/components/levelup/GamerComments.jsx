import React, { useState } from "react";
import { useInfiniteQuery, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";

export default function GamerComments({ postId, identity, onChanged }) {
  const client = useQueryClient();
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const query = useInfiniteQuery({ queryKey: ["gamer-comments", postId], initialPageParam: null, queryFn: ({ pageParam }) => base44.entities.Comment.filter({ post_id: postId }, { limit: 20, sort: "created_date", ...(pageParam ? { cursor: pageParam } : {}) }), getNextPageParam: page => page.has_more ? page.next_cursor : undefined });
  async function send(event) {
    event.preventDefault(); if (!text.trim() || !identity?.me) return; setBusy(true); setError("");
    try {
      await base44.entities.Comment.create({ post_id: postId, user_id: identity.me.id, user_name: identity.profile?.handle || identity.me.full_name, user_avatar: identity.profile?.avatar_url || identity.me.avatar_url, content: text.trim() });
      setText(""); await client.invalidateQueries({ queryKey: ["gamer-comments", postId] }); await onChanged();
    } catch (failure) { setError(failure.message || "Could not send this reply."); } finally { setBusy(false); }
  }
  if (query.error) throw query.error;
  return <div className="mt-3 space-y-3 border-t border-border pt-3">
    {query.isLoading && <p role="status" className="text-xs text-muted-foreground">Loading replies…</p>}
    {query.data?.pages.flatMap(page => page.items).map(comment => <div key={comment.id} className="rounded-xl bg-muted p-3"><p className="text-xs font-bold">{comment.user_name}</p><p className="mt-1 whitespace-pre-wrap break-words text-sm">{comment.content}</p></div>)}
    {query.hasNextPage && <button className="text-sm text-primary" disabled={query.isFetchingNextPage} onClick={() => query.fetchNextPage()}>More replies</button>}
    {identity?.me && <form onSubmit={send} className="flex gap-2"><input required maxLength={2000} value={text} onChange={event => setText(event.target.value)} className="lu-field min-w-0" aria-label="Write a reply" placeholder="Write a reply…" /><button disabled={busy || !text.trim()} className="lu-button">{busy ? "Sending…" : "Reply"}</button></form>}
    {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
  </div>;
}