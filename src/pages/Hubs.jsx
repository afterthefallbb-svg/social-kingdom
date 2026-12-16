import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import HubCard from "@/components/levelup/HubCard";

export default function Hubs() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [genre, setGenre] = useState("");
  const [platform, setPlatform] = useState("");
  const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const scope = { ...(escaped ? { name: { $regex: escaped, $options: "i" } } : {}), ...(genre ? { genre } : {}), ...(platform ? { platform: { $regex: platform, $options: "i" } } : {}) };
  const query = useInfiniteQuery({ queryKey: ["gamer-hubs", scope], initialPageParam: null, queryFn: ({ pageParam }) => base44.entities.GameHub.filter(scope, { limit: 24, sort: "-player_count", ...(pageParam ? { cursor: pageParam } : {}) }), getNextPageParam: page => page.has_more ? page.next_cursor : undefined });
  const count = useQuery({ queryKey: ["gamer-hub-count", scope], queryFn: () => base44.entities.GameHub.count(scope) });
  const genres = useQuery({ queryKey: ["gamer-genres"], queryFn: () => base44.entities.GameHub.list({ distinct: "genre" }) });
  if (query.error || count.error || genres.error) throw query.error || count.error || genres.error;
  return <div className="lu-container">
    <p className="lu-eyebrow">Game hubs</p><h1 className="text-3xl font-bold tracking-tight">Every hub is its own community</h1><p className="mt-2 text-sm text-muted-foreground">Each title has its own discussion stream and teams. {count.data !== undefined && `${count.data} communities found.`}</p>
    <div className="my-6 grid gap-3 sm:grid-cols-3"><input className="lu-field" aria-label="Search game communities" placeholder="Search all game communities" value={search} onChange={e => setSearch(e.target.value)} /><select aria-label="Filter game genre" className="lu-field" value={genre} onChange={e => setGenre(e.target.value)}><option value="">All genres</option>{genres.data?.items.filter(Boolean).sort().map(item => <option key={item}>{item}</option>)}</select><select aria-label="Filter game platform" className="lu-field" value={platform} onChange={e => setPlatform(e.target.value)}><option value="">All platforms</option>{["PC","PlayStation|PS5|PS4","Xbox","Switch","Mobile"].map((item, index) => <option key={item} value={item}>{["PC","PlayStation","Xbox","Switch","Mobile"][index]}</option>)}</select></div>
    {query.isLoading && <p role="status" className="text-sm text-muted-foreground">Loading communities…</p>}
    <div className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 lg:grid-cols-4">{query.data?.pages.flatMap(page => page.items).map(hub => <HubCard key={hub.id} hub={hub} onClick={() => navigate(`/hubs/${hub.id}`)} />)}</div>
    {!query.isLoading && !query.data?.pages[0]?.items.length && <p className="text-sm text-muted-foreground">No game communities match those filters.</p>}
    {query.hasNextPage && <button className="lu-button mt-6 w-full" disabled={query.isFetchingNextPage} onClick={() => query.fetchNextPage()}>{query.isFetchingNextPage ? "Loading…" : "Load more communities"}</button>}
  </div>;
}