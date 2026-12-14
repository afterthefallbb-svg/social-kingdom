import React, { useMemo, useState } from "react";
import moment from "moment";
import { Heart, Paperclip, Sparkles } from "lucide-react";
import { Image } from "@/components/ui/sk-image";
import CommentReplyBar from "@/components/comments/CommentReplyBar";
import CommentText from "@/components/comments/CommentText";
import { SK_USER_ID } from "@/lib/skAnswer";
import { readLikedComments, toggleLikedComment } from "@/lib/spotlightSaved";

/* Everything people have said about one Spotlight story, newest first, with the
   replies to each comment gathered underneath the comment they answer. Under
   every comment sits its blue Reply toggle; on your own comment that becomes
   Smart Response — Ask SK — which posts an informed public answer from SK. */
function StoryComment({ comment, me, liked, onLike, repliesOf, onReply, onAskSK }) {
  const [expanded, setExpanded] = useState(false);
  const [clamped, setClamped] = useState(false);
  const isLiked = liked.includes(comment.id);
  const fromSK = comment.user_id === SK_USER_ID;
  const replies = repliesOf(comment.id);

  return (
    <article className={`story-comment ${fromSK ? "is-sk" : ""}`}>
      <span className="story-comment-avatar">
        <Image src={comment.user_avatar} alt="" fittingType="fill" className="h-full w-full" />
      </span>

      <div className="story-comment-main">
        <div className="flex flex-wrap items-baseline gap-2">
          <span className="story-comment-name">{(comment.user_name || "Member").split(" ")[0]}</span>
          {fromSK && (
            <span className="story-comment-smart">
              <Sparkles size={9} /> Smart Response
            </span>
          )}
          <span className="story-comment-time">
            {comment.created_date ? moment(comment.created_date).fromNow() : ""}
          </span>
        </div>

        {comment.content && (
          <CommentText
            text={comment.content}
            expanded={expanded}
            onOverflow={setClamped}
            className="story-comment-text"
          />
        )}

        {comment.image_url && (
          <Image src={comment.image_url} alt="" fittingType="fill" className="story-comment-photo" />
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

        <CommentReplyBar
          comment={comment}
          me={me}
          onReply={(text) => onReply(comment.id, text)}
          onAskSK={() => onAskSK(comment)}
          canExpand={clamped}
          expanded={expanded}
          onToggleExpand={() => setExpanded((value) => !value)}
        />

        {replies.map((reply) => (
          <div key={reply.id} className="story-comment-thread">
            <StoryComment
              comment={reply}
              me={me}
              liked={liked}
              onLike={onLike}
              repliesOf={repliesOf}
              onReply={onReply}
              onAskSK={onAskSK}
            />
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={() => onLike(comment.id)}
        className={`story-comment-like ${isLiked ? "is-on" : ""}`}
        aria-label={isLiked ? "Remove your like" : "Like this comment"}
      >
        <Heart fill={isLiked ? "currentColor" : "none"} />
        <span>{(Number(comment.likes) || 0) + (isLiked ? 1 : 0)}</span>
      </button>
    </article>
  );
}

export default function StoryComments({ comments, loading, me, onReply, onAskSK, onScroll }) {
  const [liked, setLiked] = useState(() => readLikedComments());

  function like(id) {
    toggleLikedComment(id);
    setLiked(readLikedComments());
  }

  const threads = useMemo(() => {
    const children = new Map();
    for (const comment of comments) {
      const key = comment.parent_id || "";
      if (!children.has(key)) children.set(key, []);
      children.get(key).push(comment);
    }
    for (const list of children.values()) {
      list.sort((a, b) => new Date(a.created_date || 0) - new Date(b.created_date || 0));
    }
    // The newest conversation sits on top; the answers under it read forwards.
    const roots = [...(children.get("") || [])].reverse();
    return { children, roots };
  }, [comments]);

  const repliesOf = (parentId) => threads.children.get(parentId) || [];

  return (
    <section className="story-panel story-panel-comments" aria-label="Comments" onScroll={onScroll}>
      {loading ? (
        <div className="flex justify-center py-4">
          <div className="w-5 h-5 border-2 border-gray-200 border-t-gray-400 rounded-full animate-spin" />
        </div>
      ) : threads.roots.length === 0 ? (
        <p className="story-comment-empty">No comments posted yet.</p>
      ) : (
        threads.roots.map((comment) => (
          <StoryComment
            key={comment.id}
            comment={comment}
            me={me}
            liked={liked}
            onLike={like}
            repliesOf={repliesOf}
            onReply={onReply}
            onAskSK={onAskSK}
          />
        ))
      )}
    </section>
  );
}