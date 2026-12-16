import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, BadgeCheck, Gamepad2, Globe2, Monitor, Trophy, Users } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Image } from "@/components/ui/sk-image";
import { coverPhoto } from "@/lib/coverPhotos";
import TeamRoster from "@/components/levelup/TeamRoster";
import JoinTeamButton from "@/components/levelup/JoinTeamButton";
import TeamApplications from "@/components/levelup/TeamApplications";
import GamerFeed from "@/components/levelup/GamerFeed";
import "@/components/games/level-up.css";

/* One team's page: its banner and badge, its record, who is on the roster and
   the way in — open join, an application, or an invite. */
export default function TeamDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [team, setTeam] = useState(null);
  const [members, setMembers] = useState([]);
  const [me, setMe] = useState(null);
  const [loading, setLoading] = useState(true);
  const [missing, setMissing] = useState(false);
  const [membership, setMembership] = useState(null);

  const loadMembers = async () => {
    const [page, mine] = await Promise.all([
      base44.entities.TeamMember.filter({ team_id: id, status: "accepted" }, { limit: 100 }),
      me ? base44.entities.TeamMember.filter({ team_id: id, user_id: me.id }, { limit: 1 }) : { items: [] },
    ]);
    setMembers(page.items);
    setMembership(mine.items[0] || null);
  };
  useEffect(() => { loadMembers(); }, [id, me?.id]);

  useEffect(() => {
    let alive = true;
    base44.auth.me().then((user) => { if (alive) setMe(user); }).catch(() => {});
    base44.entities.Team.get(id)
      .then((record) => { if (alive) setTeam(record); })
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

  if (missing || !team) {
    return (
      <div className="sk-level-up min-h-screen pb-28">
        <div className="flex items-center gap-2 border-b border-border bg-card px-3 py-3">
          <button type="button" onClick={() => navigate("/teams")} aria-label="Back to teams" className="text-primary">
            <ArrowLeft size={20} />
          </button>
          <p className="text-[15px] font-bold text-foreground">Teams</p>
        </div>
        <p className="px-4 pt-10 text-center text-[13px] text-muted-foreground">
          That team is not in Level Up. Browse every team instead.
        </p>
      </div>
    );
  }

  const joined = members.filter((member) => member.status === "accepted");
  const roster = [
    ...(team.roster || []),
    ...joined.map((member) => ({ name: member.user_name, role: member.role, avatar: member.user_avatar, user_id: member.user_id })),
  ];
  const mine = membership;
  const captain = me && (me.id === team.owner_id || me.id === team.created_by_id || me.role === "admin");

  return (
    <div className="sk-level-up min-h-screen pb-28">
      <div className="sticky top-0 z-20 flex items-center gap-2 border-b border-border bg-background/90 px-3 py-2.5 backdrop-blur">
        <button type="button" onClick={() => navigate("/teams")} aria-label="Back to teams" className="text-primary">
          <ArrowLeft size={20} />
        </button>
        <p className="truncate text-[15px] font-bold text-foreground">{team.name}</p>
        {team.is_verified && <BadgeCheck size={16} className="text-primary" />}
      </div>

      <div className="relative h-48 w-full overflow-hidden">
        <Image src={team.banner_url} fallback={coverPhoto(team.id || team.name, "", "generic")} alt="" className="h-full w-full" />
        <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, rgba(6,7,14,.05) 0%, rgba(6,7,14,.55) 55%, rgba(6,7,14,.94) 100%)" }} />
        <div className="absolute inset-x-0 bottom-0 flex items-end gap-3 px-4 pb-3">
          <span className="grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-2xl border border-border bg-card sk-lift">
            <Image
              src={team.avatar_url || team.banner_url}
              fallback={coverPhoto(team.name, "", "generic")}
              alt=""
              className="h-full w-full"
              focalPointX={0.5}
              focalPointY={0.35}
            />
          </span>
          <div className="min-w-0 pb-0.5">
            <h1 className="truncate text-[24px] font-extrabold leading-tight text-white drop-shadow">{team.name}</h1>
            <p className="text-[12px] font-semibold text-white/80">[{team.tag}] · {team.game_name}</p>
          </div>
        </div>
      </div>

      <div className="mx-auto w-full max-w-2xl px-3">
        <div className="-mt-3 rounded-2xl border border-border bg-card p-3 sk-lift">
          <p className="text-[13px] font-semibold italic text-foreground/85">“{team.motto}”</p>
          <div className="mt-2.5 grid grid-cols-3 gap-2 border-t border-border pt-2.5">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">Record</p>
              <p className="flex items-center gap-1 text-[13.5px] font-extrabold text-foreground">
                <Trophy size={13} className="text-primary" /> {team.wins}W · {team.losses}L
              </p>
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">Roster</p>
              <p className="flex items-center gap-1 text-[13.5px] font-extrabold text-foreground">
                <Users size={13} /> {roster.length}/{team.member_limit}
              </p>
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">Level</p>
              <p className="text-[13.5px] font-extrabold text-foreground">{team.level}</p>
            </div>
          </div>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            <span className="flex items-center gap-1 rounded-full bg-muted px-2.5 py-0.5 text-[11px] font-semibold text-muted-foreground">
              <Gamepad2 size={11} /> {team.genre}
            </span>
            <span className="flex items-center gap-1 rounded-full bg-muted px-2.5 py-0.5 text-[11px] font-semibold text-muted-foreground">
              <Monitor size={11} /> {team.platform}
            </span>
            <span className="flex items-center gap-1 rounded-full bg-muted px-2.5 py-0.5 text-[11px] font-semibold text-muted-foreground">
              <Globe2 size={11} /> {team.region}
            </span>
          </div>
        </div>

        {team.description && (
          <p className="mt-3 text-[13px] leading-relaxed text-foreground/85">{team.description}</p>
        )}

        {team.is_recruiting && (
          <div className="mt-3 rounded-2xl border border-border bg-card p-3">
            <p className="text-[13px] font-extrabold text-foreground">Recruiting {team.looking_for || "all roles"}</p>
            <p className="mt-0.5 text-[12px] font-semibold text-muted-foreground">
              {team.join_policy === "open" ? "Open join — you are on the roster the moment you join." : team.join_policy === "apply" ? "Send an application and the captain will answer." : "This team recruits by invite only."}
            </p>
            <div className="mt-2.5">
              <JoinTeamButton team={team} me={me} existing={mine} onJoined={loadMembers} />
            </div>
          </div>
        )}

        <div className="mt-4">
          <h2 className="text-[15px] font-extrabold text-foreground">Roster</h2>
          <div className="mt-2">
            <TeamRoster roster={roster} limit={team.member_limit} />
          </div>
        </div>

        {captain && <TeamApplications teamId={id} onReviewed={loadMembers} />}
        <section className="lu-section"><h2 className="mb-4 text-xl font-bold">Team wall</h2><GamerFeed scope={{ team_id: id }} team={team} /></section>
        <button
          type="button"
          onClick={() => navigate(`/hubs`)}
          className="mt-4 w-full rounded-full border border-border bg-card py-2.5 text-[13px] font-bold text-foreground"
        >
          Find this game's hub
        </button>
      </div>
    </div>
  );
}