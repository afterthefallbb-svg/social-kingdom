import React from "react";
import { Search, X } from "lucide-react";
import { GENRES, PLATFORMS } from "@/lib/topGames";

function ChipRow({ label, values, value, onChange }) {
  return (
    <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
      <span className="shrink-0 pr-0.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">{label}</span>
      {["", ...values].map((option) => (
        <button
          key={option || "all"}
          type="button"
          onClick={() => onChange(option)}
          className={`shrink-0 rounded-full px-3 py-1 text-[12px] font-semibold transition-colors ${
            value === option ? "bg-primary text-white shadow-sm" : "bg-muted text-muted-foreground"
          }`}
        >
          {option || "All"}
        </button>
      ))}
    </div>
  );
}

/* Search over every game, plus the two filters a games library is always
   filtered by: the console it runs on and what kind of game it is. */
export default function GameFilters({ query, onQuery, platform, onPlatform, genre, onGenre, platforms = PLATFORMS, genres = GENRES }) {
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-2 sk-lift-sm">
        <Search size={16} className="shrink-0 text-primary" />
        <input
          value={query}
          onChange={(e) => onQuery(e.target.value)}
          placeholder="Search games, genres, consoles"
          className="w-full bg-transparent text-[13px] text-foreground outline-none placeholder:text-muted-foreground"
        />
        {query && (
          <button type="button" onClick={() => onQuery("")} aria-label="Clear search" className="shrink-0 text-muted-foreground">
            <X size={15} />
          </button>
        )}
      </div>
      <ChipRow label="Platform" values={platforms} value={platform} onChange={onPlatform} />
      <ChipRow label="Genre" values={genres} value={genre} onChange={onGenre} />
    </div>
  );
}