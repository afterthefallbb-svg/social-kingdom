import React, { useEffect, useState } from "react";
import { Plus, RefreshCw } from "lucide-react";
import { base44 } from "@/api/base44Client";
import PhotoComposer from "@/components/compose/PhotoComposer";
import PostCard from "@/components/profile/PostCard";
import FeedPhotoNotice from "@/components/feed/FeedPhotoNotice";
import PullToRefresh from "@/components/mobile/PullToRefresh";
import HubIconRow from "@/components/hub/HubIconRow";
import HubHeader from "@/components/hub/HubHeader";
import { Image } from "@/components/ui/sk-image";

const FB = "#2b4edb";

/* The app's front page: your friends' posts, with the community's own activity
   already in it so a new member never opens onto an empty feed. */
export default function Feed() {
  const [me, setMe] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [composeOpen, setComposeOpen] = useState(false);
  const [zoom, setZoom] = useState(null);

  async function load() {
    setLoading(true);
    try {
      const u = await base44.auth.me().catch(() => null);
      setMe(u);

      const examples = await base44.entities.Post
        .filter({ is_example: true }, { sort: "-created_date", limit: 15 })
        .catch(() => ({ items: [] }));

      // A visitor sees the community's activity; nothing else is theirs to see.
      if (!u) {
        setPosts(examples.items || []);
        return;
      }

      // 1. Friends (accepted) — their posts + yours.
      const fr = await base44.entities.Friendship
        .filter({ user_id: u.id, status: "accepted" }, { limit: 500 })
        .catch(() => ({ items: [] }));
      const friendIds = fr.items.map((f) => f.friend_id).filter(Boolean);

      // 2. Events you attend (confirmed or interested) — posts made to those events.
      const att = await base44.entities.Attendance
        .filter({ user_id: u.id }, { limit: 200 })
        .catch(() => ({ items: [] }));
      const eventIds = att.items.map((a) => a.event_id).filter(Boolean);

      // 3. CliQs you belong to — posts from your co-members.
      const mem = await base44.entities.ClickMembership
        .filter({ user_id: u.id }, { limit: 100 })
        .catch(() => ({ items: [] }));
      const clickIds = mem.items.map((m) => m.click_id).filter(Boolean);
      let coMemberIds = [];
      if (clickIds.length) {
        const coMem = await base44.entities.ClickMembership
          .filter({ click_id: { $in: clickIds } }, { limit: 500 })
          .catch(() => ({ items: [] }));
        coMemberIds = coMem.items.map((m) => m.user_id).filter((x) => x && x !== u.id);
      }

      const authorIds = Array.from(new Set([u.id, ...friendIds, ...coMemberIds]));

      const clauses = [];
      if (authorIds.length) clauses.push({ author_id: { $in: authorIds } });
      if (eventIds.length) clauses.push({ event_id: { $in: eventIds } });

      const res = clauses.length
        ? await base44.entities.Post.filter({ $or: clauses }, { sort: "-created_date", limit: 50 })
        : { items: [] };

      const seen = new Set();
      const merged = [...(examples.items || []), ...(res.items || [])]
        .filter((p) => (seen.has(p.id) ? false : (seen.add(p.id), true)))
        .sort((a, b) => new Date(b.created_date) - new Date(a.created_date));
      setPosts(merged);
    } catch {
      setPosts([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <PullToRefresh onRefresh={load}>
    <div className="min-h-screen bg-gray-50 pb-36">
      {/* Header — the same banner as the social hub, with the shortcut row beneath it. */}
      <div
        className="sticky top-0 z-20 bg-white border-b border-gray-100 pt-[env(safe-area-inset-top)]"
        data-tour="feed-top"
        style={{ containerType: "inline-size" }}
      >
        <h1 className="sr-only">Social Kingdom feed</h1>
        <HubHeader
          me={me}
          hideCliq
          extraActions={
            <>
              {me && (
                <button
                  type="button"
                  onClick={() => setComposeOpen(true)}
                  aria-label="Add post"
                  className="kingdom-menu-toggle"
                  style={{ background: FB, borderColor: FB, color: "#fff", width: 40, padding: 0 }}
                >
                  <Plus size={20} />
                </button>
              )}
              <button
                type="button"
                onClick={load}
                aria-label="Refresh"
                className="kingdom-menu-toggle"
                style={{ width: 40, padding: 0 }}
              >
                <RefreshCw size={17} />
              </button>
            </>
          }
        />
        <div className="pb-1" style={{ containerType: "inline-size" }}>
          <HubIconRow me={me} />
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-3 pt-3 space-y-3">
        {/* Compose entry (collapsed prompt) + full photo composer when opened */}
        {me && (
          <>
            {!composeOpen && <PhotoComposer me={me} onPosted={load} />}
            {composeOpen && (
              <PhotoComposer
                me={me}
                onPosted={load}
                open={composeOpen}
                onOpenChange={setComposeOpen}
              />
            )}
          </>
        )}

        {loading && (
          <div className="flex justify-center py-10">
            <div className="w-7 h-7 border-4 border-gray-200 border-t-blue-500 rounded-full animate-spin" />
          </div>
        )}

        {!loading && posts.length === 0 && (
          <div className="text-center py-16 text-gray-400 text-sm">
            Nothing in your feed yet. Tap the + to add a post, or make some friends to see their updates here.
          </div>
        )}

        {!loading && posts.map((p) =>
          p.content && p.content.trim() ? (
            <PostCard key={p.id} post={p} me={me} onDeleted={(d) => setPosts((prev) => prev.filter((x) => x.id !== d.id))} />
          ) : p.image_url ? (
            <FeedPhotoNotice key={p.id} post={p} me={me} onDeleted={(d) => setPosts((prev) => prev.filter((x) => x.id !== d.id))} onOpen={(post) => setZoom(post.image_url)} />
          ) : null
        )}
      </div>

      {/* Full-image viewer */}
      {zoom && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
          onClick={() => setZoom(null)}
        >
          <Image src={zoom} fittingType="fit" className="max-w-full max-h-full rounded-lg" />
        </div>
      )}
    </div>
    </PullToRefresh>
  );
}