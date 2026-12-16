import React, { useState } from "react";
import { useInfiniteQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Image } from "@/components/ui/sk-image";
import { avatarFor } from "@/components/levelup/avatarPresets";

export default function GamerDirectory({ me, onChoose, busy }) {
  const [search, setSearch] = useState("");
  const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const query = useInfiniteQuery({ queryKey: ["gamer-directory", escaped, me.id], initialPageParam: null, queryFn: ({ pageParam }) => base44.entities.GamerProfile.filter({ user_id: { $ne: me.id }, ...(escaped ? { handle: { $regex: escaped, $options: "i" } } : {}) }, { sort: "-created_date", limit: 20, ...(pageParam ? { cursor: pageParam } : {}) }), getNextPageParam: page => page.has_more ? page.next_cursor : undefined });
  if (query.error) throw query.error;
  return <section className="lu-section space-y-4"><div><h2 className="text-xl font-bold">Find other gamers</h2><input aria-label="Search gamers" className="lu-field mt-3" placeholder="Search gamer names" value={search} onChange={event => setSearch(event.target.value)} /></div>
    {query.isLoading && <p role="status" className="text-sm text-muted-foreground">Loading gamers…</p>}
    <div className="grid gap-3 sm:grid-cols-2">{query.data?.pages.flatMap(page => page.items).map(profile => <button disabled={busy} key={profile.id} onClick={() => onChoose(profile)} className="lu-panel flex items-center gap-3 text-left"><Image className="h-12 w-12 shrink-0 rounded-xl" src={profile.avatar_url} fallback={avatarFor("vampire").url} alt="" /><span className="min-w-0"><strong className="block truncate text-sm">{profile.handle}</strong><span className="block text-xs text-muted-foreground">{profile.platform} · {profile.region}</span><span className="mt-1 block text-xs text-primary">Message</span></span></button>)}</div>
    {!query.isLoading && !query.data?.pages[0]?.items.length && <p className="text-sm text-muted-foreground">No other gamer profiles match yet.</p>}
    {query.hasNextPage && <button disabled={query.isFetchingNextPage} className="lu-button" onClick={() => query.fetchNextPage()}>Load more gamers</button>}
  </section>;
}