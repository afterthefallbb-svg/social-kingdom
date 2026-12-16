import React, { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import useGamerIdentity from "@/components/levelup/useGamerIdentity";
import AvatarPicker from "@/components/levelup/AvatarPicker";
import { avatarFor } from "@/components/levelup/avatarPresets";

export default function GamerProfile() {
  const { data, isLoading, error: loadError } = useGamerIdentity();
  const client = useQueryClient();
  const [form, setForm] = useState(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  useEffect(() => { if (data) setForm({ handle: data.profile?.handle || data.me?.display_name || data.me?.full_name || "", bio: "", avatar_key: "vampire", frame: "cobalt", region: "North America", platform: "PC", looking_for_team: true, ...data.profile }); }, [data]);
  const change = values => { setForm(previous => ({ ...previous, ...values })); setMessage(""); };
  async function save(event) {
    event.preventDefault(); setBusy(true); setError(""); setMessage("");
    try {
      const { handle, bio, avatar_key, frame, region, platform, looking_for_team } = form;
      const values = { user_id: data.me.id, handle: handle.trim(), bio, avatar_key, avatar_url: avatarFor(avatar_key).url, frame, region, platform, looking_for_team };
      if (data.profile) await base44.entities.GamerProfile.update(data.profile.id, values);
      else await base44.entities.GamerProfile.create(values);
      await client.invalidateQueries({ queryKey: ["gamer-identity"] });
      setMessage("Your gamer profile and avatar are saved."); window.base44NativeBridge?.haptics?.notification("success");
    } catch (failure) { setError(failure.message || "Could not save your gamer profile."); } finally { setBusy(false); }
  }
  if (loadError) throw loadError;
  if (isLoading || !form) return <p className="lu-container" role="status">Loading your gamer profile…</p>;
  if (!data?.me) return <div className="lu-container"><button className="lu-button" onClick={() => base44.auth.redirectToLogin(window.location.href)}>Sign in to build your avatar</button></div>;
  return <form onSubmit={save} className="lu-container space-y-6">
    <div><p className="lu-eyebrow">Your player identity</p><h1 className="text-3xl font-bold tracking-tight">Build your avatar</h1><p className="mt-2 text-sm text-muted-foreground">Your original Level Up characters, saved separately from your Social Kingdom profile photo.</p></div>
    <AvatarPicker value={form} onChange={change} />
    <div className="lu-panel grid gap-4 sm:grid-cols-2"><label className="lu-form-label">Gamer name<input required maxLength={40} className="lu-field" value={form.handle} onChange={e => change({ handle: e.target.value })} /></label><label className="lu-form-label">Platform<select className="lu-field" value={form.platform} onChange={e => change({ platform: e.target.value })}>{["PC","PlayStation","Xbox","Nintendo Switch","Mobile","Cross-platform"].map(item => <option key={item}>{item}</option>)}</select></label><label className="lu-form-label">Region<select className="lu-field" value={form.region} onChange={e => change({ region: e.target.value })}>{["North America","South America","Europe","Asia","Oceania","Africa","Global"].map(item => <option key={item}>{item}</option>)}</select></label><label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.looking_for_team} onChange={e => change({ looking_for_team: e.target.checked })} />Looking for a team</label><label className="lu-form-label sm:col-span-2">About your player<textarea maxLength={1000} className="lu-field" rows={3} value={form.bio} onChange={e => change({ bio: e.target.value })} /></label></div>
    {error && <p role="alert" className="text-sm text-destructive">{error}</p>}{message && <p role="status" className="text-sm text-primary">{message}</p>}
    <button className="lu-button lu-button-primary" disabled={busy}>{busy ? "Saving…" : "Save gamer profile"}</button>
  </form>;
}