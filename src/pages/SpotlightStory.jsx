import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { base44 } from "@/api/base44Client";
import ShareSheet from "@/components/share/ShareSheet";
import StoryPane from "@/components/spotlight/StoryPane";
import useStoryComments from "@/hooks/useStoryComments";
import { spotlightPhoto } from "@/lib/spotlightPhotos";
import {
  isStoryLiked,
  isStorySaved,
  readSavedStories,
  toggleLikedStory,
  toggleSavedStory,
} from "@/lib/spotlightSaved";
import { toast } from "@/components/ui/use-toast";
import usePageSeo from "@/lib/seo";
import "@/components/spotlight/spotlight.css";

const SLIDE_MS = 270;
const noop = () => {};

/* One story, opened from the Spotlight library: the picture on top, the story
   and the comments in two equal boxes, and the comment box at the very bottom.
   The stories either side of this one in its category are drawn off screen, so
   a sideways swipe carries the next page in with the finger. */
export default function SpotlightStory() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [story, setStory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saved, setSaved] = useState(false);
  const [liked, setLiked] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [showComments, setShowComments] = useState(false);
  // The rest of this category, in the same popularity order the library's ring
  // of cards turns through, so a sideways swipe moves to the neighbouring story.
  const [siblings, setSiblings] = useState([]);
  const siblingsRef = useRef([]);
  // The track is moved straight on the element, so dragging never re-renders
  // the three pages and the swipe stays smooth on a phone.
  const trackRef = useRef(null);
  const dragRef = useRef(0);
  const slidingRef = useRef(false);
  const gesture = useRef(null);
  const {
    me,
    comments,
    loading: commentsLoading,
    addComment,
    addReply,
    askSmartAnswer,
  } = useStoryComments(id);

  useEffect(() => {
    let active = true;
    // A story swiped to is already in the category list, so it shows at once
    // rather than flashing a loading screen.
    const known = siblingsRef.current.find((s) => s.id === id);
    if (known) {
      setStory(known);
      setLoading(false);
      return () => { active = false; };
    }
    setLoading(true);
    base44.entities.SpotlightStory
      .get(id)
      .then((found) => { if (active) setStory(found); })
      .catch(() => {
        // A bookmarked story that has since left the feed still opens.
        const kept = readSavedStories().find((s) => s.id === id);
        if (active) setStory(kept || null);
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id]);

  useEffect(() => {
    setSaved(isStorySaved(id));
    setLiked(isStoryLiked(id));
    setShowComments(false);
  }, [id]);

  useEffect(() => {
    const categoryId = story?.category;
    if (!categoryId) return undefined;
    let active = true;
    base44.entities.SpotlightStory
      .filter({ category: categoryId }, { sort: "-score", limit: 24 })
      .then((res) => {
        if (!active) return;
        siblingsRef.current = res.items || [];
        setSiblings(res.items || []);
      })
      .catch(() => {
        if (!active) return;
        siblingsRef.current = [];
        setSiblings([]);
      });
    return () => { active = false; };
  }, [story?.category]);

  usePageSeo({
    title: story ? `${story.headline} | Spotlight` : "Spotlight | Social Kingdom",
    description: story?.summary?.slice(0, 160),
    path: `/spotlight/story/${id}`,
  });

  // A story that no longer exists answers as a real 404 to crawlers.
  useEffect(() => {
    if (loading || story) return undefined;
    const meta = document.createElement("meta");
    meta.name = "prerender-status-code";
    meta.content = "404";
    document.head.appendChild(meta);
    return () => meta.remove();
  }, [loading, story]);

  // Once the story that slid in is the one being rendered, the track settles
  // back to its resting position before anything is painted, so the page never
  // jumps.
  useLayoutEffect(() => {
    moveTrack(0, false);
  }, [story?.id]);

  const index = siblings.findIndex((s) => s.id === id);
  const previousStory = index > 0 ? siblings[index - 1] : null;
  const nextStory = index >= 0 && index < siblings.length - 1 ? siblings[index + 1] : null;
  const likes = (Number(story?.likes) || 0) + (liked ? 1 : 0);

  function back() {
    if (window.history.length > 1) navigate(-1);
    else navigate("/spotlight");
  }

  function moveTrack(offset, animate) {
    dragRef.current = offset;
    const track = trackRef.current;
    if (!track) return;
    track.style.transition = animate
      ? `transform ${SLIDE_MS}ms cubic-bezier(.22, .61, .36, 1)`
      : "none";
    track.style.transform = `translate3d(calc(-33.3333% + ${offset}px), 0, 0)`;
    // The cards draw in as the page is pushed: each story shrinks into its own
    // rounded card, so you see two separate outlines passing each other rather
    // than one page sliding straight across.
    const width = window.innerWidth || 360;
    const shrink = Math.min(Math.abs(offset) / (width * 0.5), 1);
    track.style.setProperty("--story-shrink", shrink.toFixed(3));
  }

  function startSwipe(event) {
    if (slidingRef.current) return;
    const touch = event.touches[0];
    gesture.current = { x: touch.clientX, y: touch.clientY, axis: null, width: window.innerWidth };
  }

  // The page follows the finger sideways; a vertical drag is left alone so the
  // story and its comments still scroll.
  function moveSwipe(event) {
    const run = gesture.current;
    if (!run || slidingRef.current) return;
    const touch = event.touches[0];
    const dx = touch.clientX - run.x;
    const dy = touch.clientY - run.y;
    if (!run.axis) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      run.axis = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
    }
    if (run.axis !== "x") return;
    // Under the finger nothing eases, so the page moves exactly with the touch.
    trackRef.current?.classList.add("is-dragging");
    // The first and last story have nothing beyond them, so the page only
    // gives a little rather than sliding away.
    const atEnd = (dx < 0 && !nextStory) || (dx > 0 && !previousStory);
    moveTrack(atEnd ? dx * 0.28 : dx, false);
  }

  function endSwipe() {
    const run = gesture.current;
    gesture.current = null;
    trackRef.current?.classList.remove("is-dragging");
    if (!run || run.axis !== "x") {
      moveTrack(0, true);
      return;
    }
    const threshold = Math.min(90, (run.width || 360) * 0.22);
    const offset = dragRef.current;
    if (offset <= -threshold && nextStory) slideTo(nextStory, -1);
    else if (offset >= threshold && previousStory) slideTo(previousStory, 1);
    else moveTrack(0, true);
  }

  // Carry the page the rest of the way onto its neighbour, then make that story
  // the one on screen — the page underneath is already the same story, so no
  // loading state is ever shown.
  function slideTo(target, direction) {
    slidingRef.current = true;
    moveTrack(direction * (window.innerWidth || 360), true);
    window.setTimeout(() => {
      setStory(target);
      setLoading(false);
      slidingRef.current = false;
      navigate(`/spotlight/story/${target.id}`, { replace: true });
    }, SLIDE_MS);
  }

  function save() {
    const nowSaved = toggleSavedStory(story);
    setSaved(nowSaved);
    toast({
      title: nowSaved ? "Saved to your bookmarks" : "Removed from your bookmarks",
      description: nowSaved ? "Find it under Saved Stories." : undefined,
    });
  }

  if (loading) {
    return (
      <div className="story-detail items-center justify-center">
        <div className="w-7 h-7 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin" />
      </div>
    );
  }

  if (!story) {
    return (
      <div className="story-detail">
        <div className="story-detail-bar">
          <button type="button" onClick={back} className="story-detail-back" aria-label="Back">
            <ArrowLeft size={22} />
          </button>
          <div className="story-detail-titles">
            <span className="story-detail-cat">Spotlight</span>
          </div>
        </div>
        <div className="flex flex-1 flex-col items-center justify-center gap-3 px-8 text-center">
          <p className="text-base font-bold">This story is no longer available.</p>
          <Link to="/spotlight" className="story-source-link">Back to Spotlight</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="story-detail">
      <div
        ref={trackRef}
        className="story-track"
        onTouchStart={startSwipe}
        onTouchMove={moveSwipe}
        onTouchEnd={endSwipe}
        onTouchCancel={endSwipe}
      >
        {previousStory ? (
          <StoryPane
            story={previousStory}
            likes={Number(previousStory.likes) || 0}
            onBack={noop}
            onLike={noop}
            onSave={noop}
            onShare={noop}
            onToggleComments={noop}
            onSendComment={noop}
          />
        ) : (
          <div className="story-slide" />
        )}

        <StoryPane
          story={story}
          liked={liked}
          saved={saved}
          likes={likes}
          comments={comments}
          commentsLoading={commentsLoading}
          me={me}
          showComments={showComments}
          onToggleComments={() => setShowComments((open) => !open)}
          onLike={() => setLiked(toggleLikedStory(story.id))}
          onSave={save}
          onShare={() => setShareOpen(true)}
          onSendComment={addComment}
          onReply={addReply}
          onAskSK={askSmartAnswer}
          onBack={back}
        />

        {nextStory ? (
          <StoryPane
            story={nextStory}
            likes={Number(nextStory.likes) || 0}
            onBack={noop}
            onLike={noop}
            onSave={noop}
            onShare={noop}
            onToggleComments={noop}
            onSendComment={noop}
          />
        ) : (
          <div className="story-slide" />
        )}
      </div>

      <ShareSheet
        open={shareOpen}
        onOpenChange={setShareOpen}
        title={story.headline}
        text={story.headline}
        imageUrl={story.image_url || spotlightPhoto(story.id, story.category)}
      />
    </div>
  );
}