import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import VideoPlayer from "@/components/video/VideoPlayer";
import { TOP_GAMES } from "@/lib/topGames";
import { openLevelUpApp } from "@/lib/levelUpApp";
import HubBackdrop from "@/components/hub/HubBackdrop";
import HubHeader from "@/components/hub/HubHeader";
import HubShortcuts from "@/components/hub/HubShortcuts";
import HubCategoryRow from "@/components/hub/HubCategoryRow";
import SpotlightRow from "@/components/spotlight/SpotlightRow";
import SignUpSheet from "@/components/auth/SignUpSheet";
import PermissionPrompts from "@/components/onboarding/PermissionPrompts";
import useSocialHub from "@/components/hub/useSocialHub";
import hubItems from "@/components/hub/hubItems";
import { RECOMMENDED_ROW_SIZE } from "@/lib/recommendedFriends";
import useGuest from "@/hooks/useGuest";
import usePageSeo from "@/lib/seo";
import "@/components/hub/kingdom.css";
import "@/components/hub/kingdom-materials.css";
import "@/components/hub/hub-layout.css";
import "@/components/hub/creator-stats.css";

export default function SocialHub() {
  // The hub is the app's front page, so it carries the primary search words.
  usePageSeo({
    title: "Social Kingdom — Social App, Events & People Near You",
    description:
      "Social Kingdom is the social app for your area: events happening near you, videos, CliQs, groups and people to meet. Join free and see what's on tonight.",
    keywords:
      "social app, social media app, events near me, party finder, event finder, things to do near me, local events today, meet people nearby, event planner",
    path: "/",
  });
  const navigate = useNavigate();
  const data = useSocialHub();
  const { me, videos } = data;
  const [playerState, setPlayerState] = useState(null);
  // Level Up runs the most played games in the world, ranked first to last, and
  // each card opens that game's own page in the section.
  const games = useMemo(
    () => TOP_GAMES.map((game) => ({
      id: game.slug,
      label: game.title,
      image: game.image,
      likes: game.likes,
      onClick: () => navigate(`/games/${game.slug}`),
    })),
    [navigate]
  );
  const rows = hubItems({ ...data, people: (data.people || []).slice(0, RECOMMENDED_ROW_SIZE) }, navigate);
  const { checking, guest } = useGuest();
  const [join, setJoin] = useState(null);

  /* The hub is the first thing anyone sees. A visitor may scroll it and see
     everything the app is for; anything that belongs to an account opens the
     sign-up screen, and after a few seconds of looking around it asks on its
     own — the announcement always comes first. */
  useEffect(() => {
    if (checking || !guest) return undefined;
    if (sessionStorage.getItem("sk:hub_join_asked") === "1") return undefined;
    let timer;
    const ask = () => {
      timer = setTimeout(() => {
        sessionStorage.setItem("sk:hub_join_asked", "1");
        setJoin((prev) => prev || "Join Social Kingdom");
      }, 6000);
    };
    if (window.__skWelcomeKnown && !window.__skWelcomeOpen) ask();
    else window.addEventListener("sk:welcome_done", ask, { once: true });
    return () => {
      clearTimeout(timer);
      window.removeEventListener("sk:welcome_done", ask);
    };
  }, [checking, guest]);

  const gate = (e) => {
    if (!guest) return;
    e.preventDefault();
    e.stopPropagation();
    setJoin("Join Social Kingdom");
  };

  return (
    <>
      <div className="kingdom-hub" onClickCapture={guest ? gate : undefined}>
        <HubBackdrop />
        <div className="kingdom-shell">
          <div className="kingdom-pinned">
            <HubHeader me={me} />
            <HubShortcuts me={me} onOpenVideo={(video) => setPlayerState({ videos: [video], index: 0 })} />
          </div>
          <div className="kingdom-feed" data-tour="hub-feed">
            <div className="kingdom-sections">
              <SpotlightRow tour="hub-spotlight" />
              <HubCategoryRow
                title="Level Up"
                subtitle="(Gamer Hub)"
                kind="games"
                tour="hub-games"
                onTitle={() => { if (!openLevelUpApp()) navigate("/games"); }}
                items={games}
                emptyText="No games yet."
              />
              <HubCategoryRow title="Stream Videos" kind="stream" tour="hub-stream" onTitle={() => navigate("/stream")} items={rows.stream} emptyText="No videos yet." onVideoClick={(index) => setPlayerState({ videos, index })} />
              <HubCategoryRow title="Popular Events" kind="events" tour="hub-events" onTitle={() => navigate("/browse/events")} items={rows.events} emptyText="No events in your area yet." />
              <HubCategoryRow title="Local Music" kind="artists" onTitle={() => navigate("/browse/artists")} items={rows.artists} emptyText="No local music yet." />
              <HubCategoryRow title="Suggested Friends" kind="friends" onTitle={() => navigate("/browse/friends")} items={rows.people} onRemovePerson={data.removePerson} emptyText="No one else here yet." />
            </div>
          </div>
        </div>

        {playerState && (
          <VideoPlayer
            videos={playerState.videos}
            startIndex={playerState.index}
            onClose={() => setPlayerState(null)}
          />
        )}

      </div>

      <PermissionPrompts />
      <SignUpSheet open={!!join} intent={join} onClose={() => setJoin(null)} />
    </>
  );
}