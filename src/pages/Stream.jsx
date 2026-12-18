import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Bookmark } from "lucide-react";
import { base44 } from "@/api/base44Client";
import CategoryPageHeader from "@/components/category/CategoryPageHeader";
import CategoryRow from "@/components/hub/CategoryRow";
import VideoPlayer from "@/components/video/VideoPlayer";
import VideoComposer from "@/components/video/VideoComposer";
import VideoCreateButton from "@/components/video/VideoCreateButton";
import MyVideosView from "@/components/video/MyVideosView";
import { STREAM_CATEGORIES } from "@/lib/streamCategories";
import { readFavoriteVideos, orderByFavorites, FAV_CHANGED } from "@/lib/preferences";
import usePageSeo from "@/lib/seo";

const FB = "#2b4edb";

// Streaming hub: each category shows real user videos. Tapping a video opens
// the full-screen player; the Create button opens the video composer.
export default function Stream() {
  usePageSeo({
    title: "Watch Local Videos & Streams — Social Kingdom",
    description:
      "Watch short videos from people, events and parties near you. Browse by category and see what is happening in your city on Social Kingdom.",
    keywords:
      "local videos, short videos, live streams, event videos, video feed, videos near me, social video app",
    path: "/stream",
  });
  const navigate = useNavigate();
  const [videosByCat, setVideosByCat] = useState({});
  const [loading, setLoading] = useState(true);
  const [playerState, setPlayerState] = useState(null);
  const [composing, setComposing] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [myVideosOpen, setMyVideosOpen] = useState(false);

  /* The three video categories this person picked lead the section, in the
     order they picked them. */
  const [favoriteVideos, setFavoriteVideos] = useState(() => readFavoriteVideos());
  useEffect(() => {
    const refresh = () => setFavoriteVideos(readFavoriteVideos());
    window.addEventListener(FAV_CHANGED, refresh);
    return () => window.removeEventListener(FAV_CHANGED, refresh);
  }, []);
  const orderedCategories = orderByFavorites(STREAM_CATEGORIES, favoriteVideos, "name");

  useEffect(() => {
    let active = true;
    setLoading(true);
    (async () => {
      try {
        // Each row asks for its own category, so a large library never pushes a
        // row's videos out of one shared page.
        // TikTok clips lead every row, so they are read first and the rest of
        // the category fills in behind them.
        const pages = await Promise.all(
          STREAM_CATEGORIES.map(async (c) => {
            const [tiktok, other] = await Promise.all([
              base44.entities.Video.filter(
                { category: c.name, provider: "tiktok" },
                { sort: "-created_date", limit: 24 }
              ).catch(() => ({ items: [] })),
              base44.entities.Video.filter(
                { category: c.name, provider: { $ne: "tiktok" } },
                { sort: "-created_date", limit: 24 }
              ).catch(() => ({ items: [] })),
            ]);
            return [c.name, [...(tiktok.items || []), ...(other.items || [])].slice(0, 24)];
          })
        );
        if (!active) return;
        setVideosByCat(Object.fromEntries(pages));
      } catch {
        setVideosByCat({});
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, [reloadKey]);

  return (
    <div className="min-h-screen bg-white pb-28">
      <div data-tour="stream-top">
        <CategoryPageHeader title="Stream Videos" backTo="/browse">
          <VideoCreateButton onClick={() => setComposing(true)} />
        </CategoryPageHeader>
      </div>

      <div className="px-4 mt-3">
        <button
          onClick={() => setMyVideosOpen(true)}
          className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border-2 text-sm font-semibold"
          style={{ borderColor: FB, color: FB }}
        >
          <Bookmark size={16} /> My Videos
        </button>
      </div>

      <div className="mt-4 space-y-4 px-3">
        {orderedCategories.map((c) => {
          const catVideos = videosByCat[c.name] || [];
          const items = [
            ...catVideos.map((v) => ({
              id: v.id,
              label: v.caption || v.user_name || "Video",
              image: v.thumbnail,
              emoji: "🎬",
              isVideo: true,
              author: v.user_name,
              avatar: v.user_avatar,
              likes: v.likes || 0,
              views: v.views || 0,
            })),
            ...c.items.slice(0, Math.max(0, 10 - catVideos.length)).map((s, i) => ({
              ...s,
              id: `sample-${c.name}-${i}`,
              isVideo: false,
            })),
          ];
          return (
            <CategoryRow
              key={c.name}
              title={c.name}
              items={items}
              emptyText="No videos yet."
              onTitle={() => navigate(`/stream/category?name=${encodeURIComponent(c.name)}`)}
              onVideoClick={(idx) => setPlayerState({ videos: catVideos, index: idx })}
            />
          );
        })}
        {loading && (
          <div className="flex justify-center py-8">
            <div className="w-6 h-6 border-2 border-gray-200 border-t-gray-400 rounded-full animate-spin" />
          </div>
        )}
      </div>

      {playerState && (
        <VideoPlayer videos={playerState.videos} startIndex={playerState.index} onClose={() => setPlayerState(null)} />
      )}
      {myVideosOpen && <MyVideosView onClose={() => setMyVideosOpen(false)} />}
      {composing && (
        <VideoComposer
          onCreated={() => { setComposing(false); setReloadKey((k) => k + 1); }}
          onClose={() => setComposing(false)}
        />
      )}
    </div>
  );
}