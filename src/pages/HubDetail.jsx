import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Users } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Image } from "@/components/ui/sk-image";
import { coverPhoto } from "@/lib/coverPhotos";
import { formatCount } from "@/lib/spotlight";
import TeamCard from "@/components/levelup/TeamCard";
import GamerFeed from "@/components/levelup/GamerFeed";
import "@/components/games/level-up.css";

/* One game's hub: its cover, what it plays like, and the teams recruiting for
   it right now. */
export default function HubDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [hub, setHub] = useState(null);
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    let alive = true;
    base44.entities.GameHub.get(id)
      .then((record) => {
        if (!alive) return;
        setHub(record);
        base44.entities.Team
          .filter({ game_name: record.name }, { sort: "-level", limit: 12 })
          .then((page) => { if (alive) setTeams(page.items || []); })
          .catch(() => {});
      })
      .catch((error) => { if (error.status === 404) { if (alive) setMissing(true); } else throw error; })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [id]);

  useEffect(() => {
    if (!missing) return undefined;
    const meta = document.createElement("meta");
    meta.name = "prerender-status-code";
    meta.content = "404";
    document.head.appendChild(meta);
    return () => meta.remove();
  }, [missing]);

  if (loading) {
    return (
      <div className="sk-level-up min-h-screen pb-28">
        <div className="h-56 w-full animate-pulse bg-muted" />
      </div>
    );
  }

  if (missing || !hub) {
    return (
      <div className="sk-level-up min-h-screen pb-28">
        <div className="flex items-center gap-2 border-b border-border bg-card px-3 py-3">
          <button type="button" onClick={() => navigate("/hubs")} aria-label="Back to game hubs" className="text-primary">
            <ArrowLeft size={20} />
          </button>
          <p className="text-[15px] font-bold text-foreground">Game hubs</p>
        </div>
        <p className="px-4 pt-10 text-center text-[13px] text-muted-foreground">
          That game hub is not in Level Up. Browse every hub instead.
        </p>
      </div>
    );
  }

  return (
    <div className="sk-level-up min-h-screen pb-28">
      <div className="sticky top-0 z-20 flex items-center gap-2 border-b border-border bg-background/90 px-3 py-2.5 backdrop-blur">
        <button type="button" onClick={() => navigate("/hubs")} aria-label="Back to game hubs" className="text-primary">
          <ArrowLeft size={20} />
        </button>
        <p className="truncate text-[15px] font-bold text-foreground">{hub.name}</p>
      </div>

      <div className="relative h-56 w-full overflow-hidden">
        <Image src={hub.cover_url} fallback={coverPhoto(hub.id || hub.name, "", "generic")} alt="" className="h-full w-full" />
        <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, rgba(6,7,14,.05) 0%, rgba(6,7,14,.55) 55%, rgba(6,7,14,.94) 100%)" }} />
        <div className="absolute inset-x-0 bottom-0 px-4 pb-3">
          <p className="text-[10px] font-bold uppercase tracking-[.18em] text-primary">{hub.genre} · {hub.platform}</p>
          <h1 className="mt-0.5 text-[26px] font-extrabold leading-tight text-white drop-shadow">{hub.name}</h1>
          <p className="flex items-center gap-1 text-[12px] font-semibold text-white/80">
            <Users size={12} /> {formatCount(hub.player_count)} active
          </p>
        </div>
      </div>

      <div className="mx-auto w-full max-w-2xl px-3">
        <div className="-mt-3 rounded-2xl border border-border bg-card p-3 sk-lift">
          <p className="text-[13px] leading-relaxed text-foreground/85">{hub.tagline || "A hub for this game's teams, clips and metas."}</p>
        </div>

        <div className="mt-4 flex items-baseline justify-between">
          <h2 className="text-[15px] font-extrabold text-foreground">Teams recruiting</h2>
          <button type="button" onClick={() => navigate("/teams")} className="text-[12px] font-semibold text-primary">
            All teams
          </button>
        </div>
        {teams.length ? (
          <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {teams.map((team) => (
              <TeamCard key={team.id} team={team} onClick={() => navigate(`/teams/${team.id}`)} />
            ))}
          </div>
        ) : (
          <p className="mt-2 text-[12.5px] text-muted-foreground">No team has opened a roster for this game yet.</p>
        )}
        <section className="lu-section"><h2 className="mb-4 text-xl font-bold">Discussion stream</h2><GamerFeed scope={{ game_id: hub.id }} game={hub} /></section>
      </div>
    </div>
  );
}