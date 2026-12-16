import React from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import HubCategoryRow from "@/components/hub/HubCategoryRow";
import { levelUpLinkProps } from "@/lib/levelUpApp";

export default function LevelUpRow() {
  const { data = [], isPending, isError, refetch } = useQuery({
    queryKey: ["level-up-recruiting-games"], staleTime: 60000, retry: 1,
    queryFn: async () => {
      const response = await base44.functions.invoke("getLevelUpGames", {});
      return response.data.games;
    },
  });
  const items = data.map((game) => ({
    id: game.id, label: game.title, image: game.image, likes: game.likes,
    meta: "Teams recruiting", linkProps: levelUpLinkProps(`/games/${game.id}`),
  }));
  return (
    <HubCategoryRow title="Level Up" subtitle="(Gamer Hub)" kind="games" tour="hub-games"
      titleLink={levelUpLinkProps()} items={items}
      emptyText={isPending ? "Loading recruiting games…" : isError ? "Games could not load. See All still opens the gaming hub." : "No teams are recruiting right now."}>
      <div className="mb-3 flex items-center justify-between gap-2 text-sm font-semibold">
        <span className="flex items-center gap-1.5 text-muted-foreground">
          {isPending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
          Teams recruiting
        </span>
        {isError && <button type="button" className="text-primary" onClick={() => refetch()}>Retry</button>}
        <Link to="/games?tab=all" className="rounded-full bg-primary px-3 py-1.5 text-primary-foreground shadow-sm">Play Games</Link>
      </div>
    </HubCategoryRow>
  );
}