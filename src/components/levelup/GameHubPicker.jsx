import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";

export default function GameHubPicker({ value, onChange, required = false }) {
  const [query, setQuery] = useState("");
  const [games, setGames] = useState([]);
  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const page = await base44.entities.GameHub.filter(escaped ? { name: { $regex: escaped, $options: "i" } } : {}, { sort: "-player_count", limit: 25 });
      if (active) setGames(page.items);
    }, 200);
    return () => { active = false; clearTimeout(timer); };
  }, [query]);
  return (
    <div className="space-y-2">
      <input className="lu-field" value={query} onChange={event => setQuery(event.target.value)} placeholder="Search the full game catalogue" aria-label="Find a game" />
      <select className="lu-field" required={required} aria-label="Choose a game hub" value={value?.id || ""} onChange={event => onChange(games.find(game => game.id === event.target.value) || null)}>
        <option value="">Choose a game hub</option>
        {value && !games.some(game => game.id === value.id) && <option value={value.id}>{value.name}</option>}
        {games.map(game => <option key={game.id} value={game.id}>{game.name}</option>)}
      </select>
    </div>
  );
}