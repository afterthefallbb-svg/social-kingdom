import React, { useState } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import GameHubPicker from "@/components/levelup/GameHubPicker";
import { avatarFor } from "@/components/levelup/avatarPresets";

export default function GamerPostComposer({ identity, scope = {}, game, team, onPosted }) {
  const [text, setText] = useState("");
  const [selected, setSelected] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const me = identity?.me;
  async function submit(event) {
    event.preventDefault(); if (!text.trim() || !me) return; setBusy(true); setError("");
    try {
      const chosen = game || selected;
      const profile = identity.profile;
      await base44.entities.GamerPost.create({ content: text.trim(), user_id: me.id, user_name: profile?.handle || me.full_name || "Player", user_avatar: profile?.avatar_url || me.avatar_url || avatarFor("vampire").url, ...scope, ...(chosen ? { game_id: chosen.id, game_name: chosen.name, genre: chosen.genre, platform: chosen.platform } : {}), ...(team ? { team_id: team.id, team_tag: team.tag } : {}) });
      setText(""); await onPosted(); window.base44NativeBridge?.haptics?.notification("success");
    } catch (failure) { setError(failure.message || "Could not publish this post."); } finally { setBusy(false); }
  }
  if (!me) return <div className="lu-panel"><Link to={`/login?returnTo=${encodeURIComponent(window.location.pathname)}`} className="text-primary text-sm">Sign in to join the conversation</Link></div>;
  return <form onSubmit={submit} className="lu-panel space-y-3">
    <p className="text-sm font-semibold">{team ? `Post on ${team.name}'s wall` : game ? `Talk ${game.name}` : "What's happening in your games?"}</p>
    <textarea aria-label="Write a gamer post" required rows={3} maxLength={5000} className="lu-field" placeholder="Talk strategy, find a squad, or share an update…" value={text} onChange={event => setText(event.target.value)} />
    {!game && !team && <GameHubPicker value={selected} onChange={setSelected} />}
    <div className="flex flex-wrap items-center justify-between gap-3"><span className="text-xs text-muted-foreground">Public gaming community post</span><button className="lu-button lu-button-primary" disabled={busy || !text.trim()}>{busy ? "Publishing…" : "Post"}</button></div>
    {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
  </form>;
}