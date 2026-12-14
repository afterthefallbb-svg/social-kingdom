import React, { useState } from "react";
import moment from "moment";
import { Heart, Paperclip } from "lucide-react";
import { Image } from "@/components/ui/sk-image";
import { readLikedComments, toggleLikedComment } from "@/lib/spotlightSaved";

/* Everything people have said about one Spotlight story, newest first: their
   avatar on the left, the comment beside it, and the likes it drew on the
   right. The panel itself scrolls; the page keeps it no taller than the story
   above it. */
export default function StoryComments({ comments, loading }) {
  const [liked, setLiked] = useState(() => readLikedComments());

  function like(id) {
    toggleLikedComment(id);
    setLiked(readLikedComments());
  }

  return (
    <section className="story-panel story-panel-comments" aria-label="Comments">
      {loading ? (
        <div className="flex justify-center py-4">
          <div className="w-5 h-5 border-2 border-gray-200 border-t-gray-400 rounded-full animate-spin" />
        </div>
      ) : comments.length === 0 ? (
        <p className="story-comment-empty">No comments posted yet.</p>
      ) : (
        comments.map((comment) => {
          const isLiked = liked.includes(comment.id);
          return (
            <article key={comment.id} className="story-comment">
              <span className="story-comment-avatar">
                <Image src={comment.user_avatar} alt="" fittingType="fill" className="h-full w-full" />
              </span>

              <div className="story-comment-main">
                <div className="flex items-baseline gap-2">
                  <span className="story-comment-name">
                    {(comment.user_name || "Member").split(" ")[0]}
                  </span>
                  <span className="story-comment-time">
                    {comment.created_date ? moment(comment.created_date).fromNow() : ""}
                  </span>
                </div>
                {comment.content && <p className="story-comment-text">{comment.content}</p>}
                {comment.image_url && (
                  <Image
                    src={comment.image_url}
                    alt=""
                    fittingType="fill"
                    className="story-comment-photo"
                  />
                )}
                {comment.attachment_url && (
                  <a
                    href={comment.attachment_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="story-comment-file"
                  >
                    <Paperclip size={12} />
                    {comment.attachment_name || "Attachment"}
                  </a>
                )}
              </div>

              <button
                type="button"
                onClick={() => like(comment.id)}
                className={`story-comment-like ${isLiked ? "is-on" : ""}`}
                aria-label={isLiked ? "Remove your like" : "Like this comment"}
              >
                <Heart fill={isLiked ? "currentColor" : "none"} />
                <span>{(Number(comment.likes) || 0) + (isLiked ? 1 : 0)}</span>
              </button>
            </article>
          );
        })
      )}
    </section>
  );
}