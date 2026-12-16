import React, { useState } from "react";
import { Link } from "react-router-dom";
import { MessageCircle, ThumbsUp, Heart, Crown } from "lucide-react";
import { Image } from "@/components/ui/sk-image";
import { avatarFor } from "@/components/levelup/avatarPresets";
import GamerComments from "@/components/levelup/GamerComments";

const reactions = [{ key: "thumbs", label: "Like", value: 1, Icon: ThumbsUp }, { key: "heart", label: "Love", value: 2, Icon: Heart }, { key: "crown", label: "Royalty", value: 3, Icon: Crown }];
export default function GamerPostCard({ post, identity, mine, total = 0, commentCount = 0, onReact, onChanged }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function react(reaction) {
    setBusy(true); setError("");
    try { await onReact(post, mine, reaction.key, reaction.value); } catch (failure) { setError(failure.message || "Could not save your reaction."); } finally { setBusy(false); }
  }
  return <article className="lu-panel">
    <div className="flex items-center gap-3"><Image src={post.user_avatar} fallback={avatarFor("vampire").url} alt={`${post.user_name}'s avatar`} className="h-10 w-10 shrink-0 rounded-xl" /><div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{post.user_name}</p><time className="text-xs text-muted-foreground" dateTime={post.original_published_at || post.created_date}>{new Date(post.original_published_at || post.created_date).toLocaleString([], { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}</time></div>{!post.source_id && identity?.me?.id !== post.user_id && <Link className="text-xs text-primary" to={`/level-up/messages?chat=${encodeURIComponent(post.user_id)}`}>Message</Link>}</div>
    <div className="mt-3 flex flex-wrap gap-2 text-xs text-primary">{post.game_id && <Link to={`/hubs/${post.game_id}`}>{post.game_name}</Link>}{post.team_id && <Link to={`/teams/${post.team_id}`}>[{post.team_tag}]</Link>}</div>
    <p className="sk-selectable mt-3 whitespace-pre-wrap break-words text-sm leading-relaxed">{post.content}</p>
    {post.media_url && <Image src={post.media_url} fallback={avatarFor("vampire").url} alt="Shared gaming image" className="mt-3 aspect-video w-full rounded-xl" />}
    <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-border pt-3">{reactions.map(reaction => <button type="button" disabled={busy} key={reaction.key} aria-pressed={mine?.reaction === reaction.key} onClick={() => react(reaction)} className={`inline-flex items-center gap-1 text-xs ${mine?.reaction === reaction.key ? "text-primary" : "text-muted-foreground"}`}><reaction.Icon size={15} />{reaction.label}</button>)}<span className="text-xs text-muted-foreground">{total + (post.original_likes || 0)}</span><button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="ml-auto inline-flex items-center gap-1 text-xs text-muted-foreground"><MessageCircle size={15} />{commentCount} Replies</button></div>
    {error && <p role="alert" className="mt-2 text-sm text-destructive">{error}</p>}
    {open && <GamerComments postId={post.id} identity={identity} onChanged={onChanged} />}
  </article>;
}