import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { base44 } from "@/api/base44Client";
import TeamCard from "@/components/levelup/TeamCard";
import "@/components/games/level-up.css";

const FILTERS = [
  { key: "all", label: "All teams" },
  { key: "recruiting", label: "Recruiting" },
];

/* Every team in Level Up: rosters with a page, a record and an open slot. */
export default function Teams() {
  const navigate = useNavigate();
  const [filter, setFilter] = useState("all");
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    base44.entities.Team
      .filter(filter === "recruiting" ? { is_recruiting: true } : {}, { sort: "-level", limit: 60 })
      .then((page) => { if (alive) setTeams(page.items || []); })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [filter]);

  return (
    <div className="sk-level-up min-h-screen pb-28">
      <div className="sticky top-0 z-20 flex items-center gap-2 border-b border-border bg-background/90 px-3 py-2.5 backdrop-blur">
        <button type="button" onClick={() => navigate("/games")} aria-label="Back to Level Up" className="text-primary">
          <ArrowLeft size={20} />
        </button>
        <p className="truncate text-[15px] font-bold text-foreground">Teams</p>
      </div>

      <div className="mx-auto w-full max-w-3xl px-3 pt-3">
        <h1 className="text-[22px] font-extrabold leading-tight text-foreground">Find your team</h1>
        <p className="mt-1 text-[12.5px] font-semibold text-muted-foreground">
          Rosters with a page, a record and an open slot.
        </p>

        <div role="tablist" aria-label="Team filters" className="mt-3 flex gap-2 overflow-x-auto no-scrollbar">
          {FILTERS.map((item) => (
            <button
              key={item.key}
              type="button"
              role="tab"
              aria-selected={filter === item.key}
              onClick={() => setFilter(item.key)}
              className={`shrink-0 rounded-full px-4 py-1.5 text-[12.5px] font-bold transition-colors ${
                filter === item.key ? "bg-primary text-primary-foreground shadow-sm" : "bg-muted text-muted-foreground"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="aspect-[4/3] animate-pulse rounded-2xl bg-muted" />
            ))}
          </div>
        ) : teams.length ? (
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {teams.map((team) => (
              <TeamCard key={team.id} team={team} onClick={() => navigate(`/teams/${team.id}`)} />
            ))}
          </div>
        ) : (
          <p className="mt-6 text-center text-[13px] text-muted-foreground">No teams are recruiting right now.</p>
        )}
      </div>
    </div>
  );
}