import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import HubCategoryRow from "@/components/hub/HubCategoryRow";
import { rotateDaily } from "@/lib/dailyRotation";
import { coverPhoto } from "@/lib/coverPhotos";

/* Level Up's row on the hub: the teams recruiting right now, each opening its
   own page inside Social Kingdom. Which teams lead the row turns over every
   day, and no two cards ever carry the same picture on the front page. */
export default function LevelUpRow() {
  const navigate = useNavigate();
  const [teams, setTeams] = useState([]);

  useEffect(() => {
    let alive = true;
    base44.entities.Team
      .filter({ is_recruiting: true }, { sort: "-level", limit: 12 })
      .then((page) => { if (alive) setTeams(page.items || []); })
      .catch(() => {});
    return () => { alive = false; };
  }, []);

  const seen = new Set();
  const items = [];
  for (const team of rotateDaily(teams, "levelup")) {
    const image = team.banner_url || coverPhoto(team.id || team.name, "", "generic");
    if (seen.has(image)) continue;
    seen.add(image);
    items.push({
      id: team.id,
      label: team.name,
      image: team.banner_url,
      meta: `${team.game_name} · ${team.roster?.length || team.member_count}/${team.member_limit}`,
      record: `${team.wins}W · ${team.losses}L`,
      onClick: () => navigate(`/teams/${team.id}`),
    });
  }

  return (
    <HubCategoryRow
      title="Level Up"
      subtitle="LFG: Team Recruiting & Team Builder"
      kind="teams"
      tour="hub-games"
      onTitle={() => navigate("/games")}
      items={items}
      emptyText="No teams are recruiting right now."
    >
      <div className="mb-1 flex items-center justify-between gap-2 text-[13px] font-semibold">
        <Link to="/teams" className="text-muted-foreground">Teams recruiting</Link>
        <Link to="/games?tab=all" className="rounded-full bg-primary px-3 py-1 text-primary-foreground shadow-sm">Play Games</Link>
      </div>
    </HubCategoryRow>
  );
}