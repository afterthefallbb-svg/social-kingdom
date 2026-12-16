import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Plus, UserRound } from "lucide-react";
import { base44 } from "@/api/base44Client";
import LevelUpHero from "@/components/levelup/LevelUpHero";
import TeamCard from "@/components/levelup/TeamCard";
import HubCard from "@/components/levelup/HubCard";
import GamerFeed from "@/components/levelup/GamerFeed";

export default function CommunityHome() {
  const navigate = useNavigate();
  const query = useQuery({ queryKey: ["gamer-community-home"], queryFn: async () => {
    const [teams, hubs, total, teamCount] = await Promise.all([base44.entities.Team.filter({ is_recruiting: true }, { sort: "-level", limit: 3 }), base44.entities.GameHub.list({ sort: "-player_count", limit: 8 }), base44.entities.GameHub.count({}), base44.entities.Team.count({})]);
    return { teams: teams.items, hubs: hubs.items, total, teamCount };
  } });
  if (query.error) throw query.error;
  return <div className="lu-container">
    <LevelUpHero />
    <div className="mt-5 flex flex-wrap items-center gap-3"><Link className="lu-button lu-button-primary" to="/teams/create"><Plus size={16} />Create a team</Link><Link className="lu-button" to="/level-up/profile"><UserRound size={16} />Build my avatar</Link>{query.data && <p className="text-sm text-muted-foreground">{query.data.total} game communities · {query.data.teamCount} teams</p>}</div>
    <section className="lu-section"><div className="lu-section-heading"><div><h2>Teams recruiting</h2><p className="mt-1 text-sm text-muted-foreground">Rosters with a page, a record and an open slot.</p></div><Link className="text-sm text-primary" to="/teams">All teams →</Link></div>
      {query.isLoading ? <p role="status" className="text-sm text-muted-foreground">Loading teams…</p> : <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">{query.data.teams.map(team => <TeamCard key={team.id} team={team} onClick={() => navigate(`/teams/${team.id}`)} />)}</div>}
      {query.data && !query.data.teams.length && <p className="text-sm text-muted-foreground">No teams are recruiting yet. Create the first roster.</p>}
    </section>
    <section className="lu-section"><div className="lu-section-heading"><div><h2>Game hubs</h2><p className="mt-1 text-sm text-muted-foreground">A discussion community for every title, not a game launcher.</p></div><Link className="text-sm text-primary" to="/hubs">All hubs →</Link></div><div className="grid grid-cols-2 gap-4 md:grid-cols-4">{query.data?.hubs.map(hub => <HubCard key={hub.id} hub={hub} onClick={() => navigate(`/hubs/${hub.id}`)} />)}</div></section>
    <section className="lu-section max-w-3xl"><div className="lu-section-heading"><h2>Latest from the feed</h2><Link className="text-sm text-primary" to="/level-up/feed">Open the feed →</Link></div><GamerFeed showComposer={false} /></section>
  </div>;
}