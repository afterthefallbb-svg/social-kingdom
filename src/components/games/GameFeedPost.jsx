import React from "react";
import { Crown, Heart, MessageCircle, ThumbsUp } from "lucide-react";
import { Image } from "@/components/ui/sk-image";
import { formatCount } from "@/lib/spotlight";

const REACTIONS = [
  { key: "like", label: "Like", icon: ThumbsUp, weight: 1 },
  { key: "love", label: "Love", icon: Heart, weight: 2 },
  { key: "royalty", label: "Royalty", icon: Crown, weight: 3 },
];

/* One person's post in a game's feed, with the app's three reactions on it. */
export default function GameFeedPost({ post, reaction, onReact }) {
  const shown = post.likes + (reaction ? REACTIONS.find((r) => r.key === reaction)?.weight || 0 : 0);
  return (
    <article className="rounded-2xl border border-gray-100 bg-white p-3 sk-lift-sm">
      <header className="flex items-center gap-2">
        <span className="h-9 w-9 shrink-0 overflow-hidden rounded-full bg-gray-100 sk-avatar">
          <Image src={post.avatar} alt="" className="h-full w-full" />
        </span>
        <div className="min-w-0">
          <p className="truncate text-[13px] font-bold leading-tight text-gray-900">{post.author}</p>
          <p className="text-[11px] leading-tight text-gray-500">{post.time} ago</p>
        </div>
      </header>

      <p className="mt-2 text-[13.5px] leading-relaxed text-gray-800">{post.text}</p>

      <footer className="mt-2.5 flex items-center gap-3 border-t border-gray-100 pt-2">
        {REACTIONS.map(({ key, label, icon: Icon }) => {
          const active = reaction === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => onReact(active ? null : key)}
              aria-label={label}
              aria-pressed={active}
              className={`flex items-center gap-1 text-[12px] font-semibold ${active ? "text-primary" : "text-gray-500"}`}
            >
              <Icon size={15} fill={active ? "currentColor" : "none"} strokeWidth={active ? 0 : 2} />
              {key === "like" ? formatCount(shown) : label}
            </button>
          );
        })}
        <span className="ml-auto flex items-center gap-1 text-[12px] font-semibold text-gray-500">
          <MessageCircle size={15} />
          {post.comments}
        </span>
      </footer>
    </article>
  );
}