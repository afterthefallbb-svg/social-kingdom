import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Search } from "lucide-react";
import { base44 } from "@/api/base44Client";
import HubCard from "@/components/levelup/HubCard";
import "@/components/games/level-up.css";

/* Every game hub in Level Up, with the console and the genre it plays on. */
export default function Hubs() {
  const navigate = useNavigate();
  const [hubs, setHubs] = useState([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    base44.entities.GameHub
      .list({ sort: "-player_count", limit: 60 })
      .then((page) => { if (alive) setHubs(page.items || []); })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, []);

  const words = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const results = hubs.filter((hub) => {
    if (!words.length) return true;
    const haystack = `${hub.name} ${hub.genre} ${hub.platform} ${hub.tagline || ""}`.toLowerCase();
    return words.every((word) => haystack.includes(word));
  });

  return (
    <div className="sk-level-up min-h-screen pb-28">
      <div className="sticky top-0 z-20 flex items-center gap-2 border-b border-border bg-background/90 px-3 py-2.5 backdrop-blur">
        <button type="button" onClick={() => navigate("/games")} aria-label="Back to Level Up" className="text-primary">
          <ArrowLeft size={20} />
        </button>
        <p className="truncate text-[15px] font-bold text-foreground">Game hubs</p>
      </div>

      <div className="mx-auto w-full max-w-3xl px-3 pt-3">
        <h1 className="text-[22px] font-extrabold leading-tight text-foreground">A hub per title</h1>
        <p className="mt-1 text-[12.5px] font-semibold text-muted-foreground">
          Pick a game, then find the teams playing it.
        </p>

        <label className="mt-3 flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-2">
          <Search size={15} className="text-muted-foreground" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search games, genres, consoles"
            aria-label="Search game hubs"
            className="w-full bg-transparent text-[13px] font-semibold text-foreground outline-none placeholder:text-muted-foreground"
          />
        </label>

        {loading ? (
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="aspect-[4/3] animate-pulse rounded-2xl bg-muted" />
            ))}
          </div>
        ) : results.length ? (
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {results.map((hub) => (
              <HubCard key={hub.id} hub={hub} onClick={() => navigate(`/hubs/${hub.id}`)} />
            ))}
          </div>
        ) : (
          <p className="mt-6 text-center text-[13px] text-muted-foreground">No game hubs match that search.</p>
        )}
      </div>
    </div>
  );
}