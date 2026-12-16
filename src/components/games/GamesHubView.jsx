import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ChevronRight, Heart, Play } from "lucide-react";
import { Image } from "@/components/ui/sk-image";
import { coverPhoto } from "@/lib/coverPhotos";
import { formatCount } from "@/lib/spotlight";
import { TOP_GAMES } from "@/lib/topGames";
import { base44 } from "@/api/base44Client";
import TeamCard from "@/components/levelup/TeamCard";
import HubCard from "@/components/levelup/HubCard";
import { GAME_GENRES } from "@/lib/gameCategories";
import GameRow from "@/components/games/GameRow";

/* The Level Up hub: the teams recruiting right now, the game hubs they play in,
   what the whole world is playing, and every genre that can be jumped into. */
export default function GamesHubView({ hero, onPlay, onOpenGame, onSeeAll }) {
  const navigate = useNavigate();
  const [teams, setTeams] = useState([]);
  const [hubs, setHubs] = useState([]);

  useEffect(() => {
    let alive = true;
    base44.entities.Team
      .filter({ is_recruiting: true }, { sort: "-level", limit: 8 })
      .then((page) => { if (alive) setTeams(page.items || []); })
      .catch(() => {});
    base44.entities.GameHub
      .list({ sort: "-player_count", limit: 8 })
      .then((page) => { if (alive) setHubs(page.items || []); })
      .catch(() => {});
    return () => { alive = false; };
  }, []);

  return (
    <div className="space-y-4 pb-4">
      <section className="relative mx-3 mt-3 overflow-hidden rounded-3xl border border-border bg-card">
        <div className="relative aspect-[16/9] w-full">
          <Image src={hero.image} fallback={coverPhoto(hero.slug, "", "generic")} alt="" className="h-full w-full" />
          <div
            className="absolute inset-0"
            style={{ background: "linear-gradient(180deg, rgba(6,7,14,0) 28%, rgba(6,7,14,.94) 100%)" }}
          />
          <div className="absolute inset-x-0 bottom-0 p-3">
            <p className="text-[10px] font-extrabold uppercase tracking-[.2em] text-primary">Most played · #{hero.rank}</p>
            <h2 className="mt-0.5 text-[22px] font-extrabold leading-tight text-white">{hero.title}</h2>
            <p className="text-[11.5px] font-semibold text-white/70">{hero.publisher} · {hero.players}</p>
          </div>
        </div>
        <div className="flex items-center gap-2 p-3">
          <button
            type="button"
            onClick={() => onPlay({ title: hero.title, embed: hero.embed, image: hero.image })}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-primary py-2.5 text-[13px] font-bold text-white shadow-sm"
          >
            <Play size={15} fill="currentColor" strokeWidth={0} /> Play now
          </button>
          <button
            type="button"
            onClick={() => onOpenGame(hero)}
            aria-label={`Open the ${hero.title} feed`}
            className="flex items-center gap-1.5 rounded-full bg-muted px-4 py-2.5 text-[13px] font-bold text-foreground"
          >
            <Heart size={15} fill="currentColor" strokeWidth={0} className="text-primary" />
            {formatCount(hero.likes)}
          </button>
        </div>
      </section>

      <section className="px-3">
        <div className="flex items-baseline justify-between">
          <h2 className="text-[15px] font-extrabold text-foreground">Teams recruiting</h2>
          <Link to="/teams" className="flex items-center gap-0.5 text-[12px] font-semibold text-primary">
            All teams <ChevronRight size={14} />
          </Link>
        </div>
        <div className="mt-2 flex gap-3 overflow-x-auto no-scrollbar pb-1">
          {teams.map((team) => (
            <TeamCard key={team.id} team={team} onClick={() => navigate(`/teams/${team.id}`)} className="w-[150px] shrink-0" />
          ))}
        </div>
        {!teams.length && <p className="mt-1 text-[12px] text-muted-foreground">No team has opened a roster yet.</p>}
      </section>

      <section className="px-3">
        <div className="flex items-baseline justify-between">
          <h2 className="text-[15px] font-extrabold text-foreground">Game hubs</h2>
          <Link to="/hubs" className="flex items-center gap-0.5 text-[12px] font-semibold text-primary">
            All hubs <ChevronRight size={14} />
          </Link>
        </div>
        <div className="mt-2 flex gap-3 overflow-x-auto no-scrollbar pb-1">
          {hubs.map((hub) => (
            <HubCard key={hub.id} hub={hub} onClick={() => navigate(`/hubs/${hub.id}`)} className="w-[150px] shrink-0" />
          ))}
        </div>
        {!hubs.length && <p className="mt-1 text-[12px] text-muted-foreground">No game hubs yet.</p>}
      </section>

      <section className="px-3">
        <div className="flex items-baseline justify-between">
          <h2 className="text-[15px] font-extrabold text-foreground">Most played in the world</h2>
          <button type="button" onClick={onSeeAll} className="flex items-center gap-0.5 text-[12px] font-semibold text-primary">
            All games <ChevronRight size={14} />
          </button>
        </div>
        <div className="mt-2 flex gap-3 overflow-x-auto no-scrollbar pb-1">
          {TOP_GAMES.slice(0, 10).map((game) => (
            <button key={game.slug} type="button" onClick={() => onOpenGame(game)} className="w-[132px] shrink-0 text-left">
              <span className="relative block aspect-[4/3] overflow-hidden rounded-2xl border border-border bg-muted sk-lift-sm">
                <Image src={game.image} fallback={coverPhoto(game.slug, "", "generic")} alt="" className="h-full w-full" />
                <span className="absolute left-1.5 top-1.5 grid h-5 min-w-[20px] place-items-center rounded-full bg-black/70 px-1 text-[10px] font-extrabold text-white">
                  #{game.rank}
                </span>
              </span>
              <span className="mt-1 block truncate text-[12px] font-bold text-foreground">{game.title}</span>
              <span className="flex items-center gap-1 text-[11px] font-semibold text-muted-foreground">
                <Heart size={11} fill="currentColor" strokeWidth={0} className="text-primary" />
                {formatCount(game.likes)}
              </span>
            </button>
          ))}
        </div>
      </section>

      <div className="px-3">
        <h2 className="text-[15px] font-extrabold text-foreground">Browse by genre</h2>
      </div>
      {GAME_GENRES.map((genre) => (
        <GameRow key={genre.name} genre={genre} onPlay={onPlay} />
      ))}
    </div>
  );
}