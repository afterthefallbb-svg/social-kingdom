import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useInfiniteQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import TeamCard from "@/components/levelup/TeamCard";

export default function Teams() {
  const navigate = useNavigate();
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [game, setGame] = useState("");
  const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const escapedGame = game.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const scope = { ...(filter === "recruiting" ? { is_recruiting: true } : {}), ...(escaped ? { name: { $regex: escaped, $options: "i" } } : {}), ...(escapedGame ? { game_name: { $regex: escapedGame, $options: "i" } } : {}) };
  const query = useInfiniteQuery({ queryKey: ["gamer-teams", scope], initialPageParam: null, queryFn: ({ pageParam }) => base44.entities.Team.filter(scope, { sort: "-created_date", limit: 24, ...(pageParam ? { cursor: pageParam } : {}) }), getNextPageParam: page => page.has_more ? page.next_cursor : undefined });
  if (query.error) throw query.error;
  return <div className="lu-container">
    <div className="lu-section-heading"><div><p className="lu-eyebrow">Teams</p><h1 className="text-3xl font-bold tracking-tight">Find the people you queue with</h1><p className="mt-2 max-w-2xl text-sm text-muted-foreground">Every team gets a page, a roster and its own wall. Filter by game or jump straight into recruiting.</p></div><Link className="lu-button lu-button-primary" to="/teams/create">+ Create a team</Link></div>
    <div className="my-6 grid gap-3 sm:grid-cols-3"><input className="lu-field" aria-label="Search teams" placeholder="Search teams" value={search} onChange={e => setSearch(e.target.value)} /><input className="lu-field" aria-label="Filter teams by game" placeholder="Game title" value={game} onChange={e => setGame(e.target.value)} /><select aria-label="Recruiting filter" className="lu-field" value={filter} onChange={e => setFilter(e.target.value)}><option value="all">All teams</option><option value="recruiting">Recruiting</option></select></div>
    {query.isLoading && <p role="status" className="text-sm text-muted-foreground">Loading teams…</p>}
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">{query.data?.pages.flatMap(page => page.items).map(team => <TeamCard key={team.id} team={team} onClick={() => navigate(`/teams/${team.id}`)} />)}</div>
    {!query.isLoading && !query.data?.pages[0]?.items.length && <p className="lu-panel text-sm text-muted-foreground">No teams match yet. Create your own roster above.</p>}
    {query.hasNextPage && <button className="lu-button mt-6 w-full" disabled={query.isFetchingNextPage} onClick={() => query.fetchNextPage()}>Load more teams</button>}
  </div>;
}