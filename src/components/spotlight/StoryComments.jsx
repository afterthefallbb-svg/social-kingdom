import React from "react";
import moment from "moment";
import { Paperclip } from "lucide-react";
import { Image } from "@/components/ui/sk-image";

/* Everything people have said about one Spotlight story, newest first. */
export default function StoryComments({ comments, loading }) {
  return (
    <section className="story-panel" aria-label="Comments">
      <div className="story-panel-head">
        <span className="story-panel-title">Comments</span>
        <span className="story-panel-count">{comments.length}</span>
      </div>

      {loading ? (
        <div className="flex justify-center py-6">
          <div className="w-5 h-5 border-2 border-gray-200 border-t-gray-400 rounded-full animate-spin" />
        </div>
      ) : comments.length === 0 ? (
        <p className="story-comment-empty">No comments yet. Say what you think.</p>
      ) : (
        comments.map((comment) => (
          <article key={comment.id} className="story-comment">
            <span className="story-comment-avatar">
              <Image src={comment.user_avatar} alt="" fittingType="fill" className="h-full w-full" />
            </span>
            <div className="min-w-0 flex-1">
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
          </article>
        ))
      )}
    </section>
  );
}