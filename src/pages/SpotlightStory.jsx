import React, { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Bookmark, ChevronDown, ChevronUp, Eye, Heart, MessageCircle, Share2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Image } from "@/components/ui/sk-image";
import ShareSheet from "@/components/share/ShareSheet";
import StoryComments from "@/components/spotlight/StoryComments";
import StoryComposer from "@/components/spotlight/StoryComposer";
import useStoryComments from "@/hooks/useStoryComments";
import { formatCount, spotlightCategory } from "@/lib/spotlight";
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

/* One story, opened from the Spotlight library: the picture on top, the story
   and the comments in two equal boxes that each scroll on their own, and the
   comment box at the very bottom. */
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
  const touchStart = useRef(null);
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
      .then((res) => { if (active) setSiblings(res.items || []); })
      .catch(() => { if (active) setSiblings([]); });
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

  const category = spotlightCategory(story?.category);
  const picture = story ? story.image_url || spotlightPhoto(story.id, story.category) : "";
  const likes = (Number(story?.likes) || 0) + (liked ? 1 : 0);

  function back() {
    if (window.history.length > 1) navigate(-1);
    else navigate("/spotlight");
  }

  function startSwipe(event) {
    const touch = event.touches[0];
    touchStart.current = { x: touch.clientX, y: touch.clientY };
  }

  // A sideways swipe moves to the next story in the category — left for the
  // next one, right for the one before — while a vertical drag still scrolls.
  function endSwipe(event) {
    const start = touchStart.current;
    touchStart.current = null;
    if (!start) return;
    const touch = event.changedTouches[0];
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    const index = siblings.findIndex((s) => s.id === id);
    if (index < 0) return;
    const next = siblings[index + (dx < 0 ? 1 : -1)];
    if (next) navigate(`/spotlight/story/${next.id}`, { replace: true });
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
    <div className="story-detail" onTouchStart={startSwipe} onTouchEnd={endSwipe}>
      <div className="story-detail-bar">
        <button type="button" onClick={back} className="story-detail-back" aria-label="Back">
          <ArrowLeft size={22} />
        </button>
        <div className="story-detail-titles">
          <span className="story-detail-cat">{category.name}</span>
          <span className="story-detail-via">
            {story.source_name ? `via ${story.source_name}` : "Unfiltered: News & Comments"}
          </span>
        </div>
        <Link to="/spotlight/saved" className="story-detail-back" aria-label="Saved stories">
          <Bookmark size={19} />
        </Link>
      </div>

      <div className="story-detail-picture">
        <span className="story-detail-photo">
          <Image src={picture} fallback={spotlightPhoto(story.id, story.category)} alt="" className="h-full w-full" />
        </span>
        <div className="story-detail-actions">
          <button
            type="button"
            onClick={() => setLiked(toggleLikedStory(story.id))}
            className={`story-detail-action ${liked ? "is-on" : ""}`}
            aria-label={liked ? "Remove your like" : "Like this story"}
          >
            <Heart />
          </button>
          <span className="story-detail-count">{formatCount(likes)}</span>
          <button
            type="button"
            onClick={save}
            className={`story-detail-action ${saved ? "is-on" : ""}`}
            aria-label={saved ? "Remove bookmark" : "Save this story"}
          >
            <Bookmark />
          </button>
          <button
            type="button"
            onClick={() => setShareOpen(true)}
            className="story-detail-action"
            aria-label="Share this story"
          >
            <Share2 />
          </button>
        </div>
      </div>

      <div className="story-detail-panels">
        {showComments ? (
          <>
            <button
              type="button"
              className="story-panel-toggle"
              onClick={() => setShowComments(false)}
              aria-label="Close comments"
            >
              <span>Close comments</span>
              <ChevronDown />
            </button>
            <StoryComments
              comments={comments}
              loading={commentsLoading}
              me={me}
              onReply={addReply}
              onAskSK={askSmartAnswer}
            />
          </>
        ) : (
          <>
            <section className="story-panel story-panel-story" aria-label="Story">
              <h1 className="story-headline">{story.headline}</h1>
              <div className="story-stats">
                <span><Heart />{formatCount(likes)} likes</span>
                <span><MessageCircle />{formatCount(story.comments || comments.length)} talking</span>
                {story.impressions ? <span><Eye />{formatCount(story.impressions)}</span> : null}
              </div>
              {story.summary && <p className="story-body">{story.summary}</p>}
              {story.published_at && (
                <span className="story-date">
                  Published {new Date(story.published_at).toLocaleString()}
                </span>
              )}
            </section>
            <button
              type="button"
              className="story-panel-toggle"
              onClick={() => setShowComments(true)}
              aria-label="View comments"
            >
              <ChevronUp />
              <span>View comments</span>
            </button>
          </>
        )}
      </div>

      <StoryComposer onSend={addComment} me={me} />

      <ShareSheet
        open={shareOpen}
        onOpenChange={setShareOpen}
        title={story.headline}
        text={story.headline}
        imageUrl={picture}
      />
    </div>
  );
}