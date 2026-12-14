import React, { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Bookmark,
  ChevronDown,
  ChevronUp,
  Eye,
  Heart,
  MessageCircle,
  Share2,
} from "lucide-react";
import { Image } from "@/components/ui/sk-image";
import StoryComments from "@/components/spotlight/StoryComments";
import StoryComposer from "@/components/spotlight/StoryComposer";
import { formatCount, spotlightCategory } from "@/lib/spotlight";
import { spotlightPhoto } from "@/lib/spotlightPhotos";

/* One story as a whole page inside the sideways track: the top bar, the photo
   with its marks, the story and its comments, and the comment box. The pages
   either side are drawn the same way, so the next story is already there to
   slide onto instead of a loading screen. */
export default function StoryPane({
  story,
  liked = false,
  saved = false,
  likes = 0,
  comments = [],
  commentsLoading = false,
  me = null,
  showComments = false,
  onToggleComments,
  onLike,
  onSave,
  onShare,
  onSendComment,
  onReply,
  onAskSK,
  onBack,
}) {
  const category = spotlightCategory(story.category);
  const picture = story.image_url || spotlightPhoto(story.id, story.category);
  const panelsRef = useRef(null);

  // Reading down the story draws the panel in a little — a small, steady shrink
  // that follows the scroll and lets go again at the top.
  function shrinkPanels(event) {
    const panels = panelsRef.current;
    if (!panels) return;
    const progress = Math.min(event.currentTarget.scrollTop / 160, 1);
    panels.style.transform = `scale(${1 - progress * 0.06})`;
  }

  // Opening the other panel, or swiping to another story, starts at full size.
  useEffect(() => {
    if (panelsRef.current) panelsRef.current.style.transform = "scale(1)";
  }, [story.id, showComments]);

  return (
    <div className="story-slide">
      <div className="story-detail-bar">
        <button type="button" onClick={onBack} className="story-detail-back" aria-label="Back">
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
          <Image
            src={picture}
            fallback={spotlightPhoto(story.id, story.category)}
            alt=""
            className="h-full w-full"
          />
        </span>
        <div className="story-detail-actions">
          <button
            type="button"
            onClick={onLike}
            className={`story-detail-action ${liked ? "is-on" : ""}`}
            aria-label={liked ? "Remove your like" : "Like this story"}
          >
            <Heart />
          </button>
          <span className="story-detail-count">{formatCount(likes)}</span>
          <button
            type="button"
            onClick={onSave}
            className={`story-detail-action ${saved ? "is-on" : ""}`}
            aria-label={saved ? "Remove bookmark" : "Save this story"}
          >
            <Bookmark />
          </button>
          <button
            type="button"
            onClick={onShare}
            className="story-detail-action"
            aria-label="Share this story"
          >
            <Share2 />
          </button>
        </div>
      </div>

      <div className="story-detail-panels" ref={panelsRef}>
        {showComments ? (
          <>
            <button
              type="button"
              className="story-panel-toggle"
              onClick={onToggleComments}
              aria-label="Close comments"
            >
              <span>Close comments</span>
              <ChevronDown />
            </button>
            <StoryComments
              comments={comments}
              loading={commentsLoading}
              me={me}
              onReply={onReply}
              onAskSK={onAskSK}
              onScroll={shrinkPanels}
            />
          </>
        ) : (
          <>
            <section className="story-panel story-panel-story" aria-label="Story" onScroll={shrinkPanels}>
              <h1 className="story-headline">{story.headline}</h1>
              <div className="story-stats">
                <span>
                  <Heart />
                  {formatCount(likes)} likes
                </span>
                <span>
                  <MessageCircle />
                  {formatCount(story.comments || comments.length)} talking
                </span>
                {story.impressions ? (
                  <span>
                    <Eye />
                    {formatCount(story.impressions)}
                  </span>
                ) : null}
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
              onClick={onToggleComments}
              aria-label="View comments"
            >
              <ChevronUp />
              <span>View comments</span>
            </button>
          </>
        )}
      </div>

      {/* Keyed by the story, so a half-written comment never carries onto the
          next story when the page slides. */}
      <StoryComposer key={story.id} onSend={onSendComment} me={me} />
    </div>
  );
}