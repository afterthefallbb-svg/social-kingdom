import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import GameHubPicker from "@/components/levelup/GameHubPicker";

export default function CreateTeam() {
  const navigate = useNavigate();
  const [game, setGame] = useState(null);
  const [form, setForm] = useState({ name: "", tag: "", motto: "", description: "", platform: "PC", region: "North America", looking_for: "All roles", member_limit: 6, join_policy: "apply" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const change = (key, value) => setForm(previous => ({ ...previous, [key]: value }));
  async function submit(event) {
    event.preventDefault(); if (!game) return; setBusy(true); setError("");
    try {
      const result = await base44.functions.invoke("levelUpTeam", { action: "create", team: { ...form, game_id: game.id } });
      if (result.data.error) throw new Error(result.data.error);
      window.base44NativeBridge?.haptics?.notification("success");
      navigate(`/teams/${result.data.team.id}`);
    } catch (failure) { setError(failure.response?.data?.error || failure.message || "Could not create your team."); } finally { setBusy(false); }
  }
  return <form onSubmit={submit} className="lu-container space-y-6">
    <div><p className="lu-eyebrow">Build your roster</p><h1 className="text-3xl font-bold tracking-tight">Create a team</h1><p className="mt-2 text-sm text-muted-foreground">Your own team page, recruiting settings, roster and public team wall.</p></div>
    <div className="lu-panel grid gap-4 sm:grid-cols-2">
      <label className="lu-form-label">Team name<input required minLength={2} maxLength={60} className="lu-field" value={form.name} onChange={e => change("name", e.target.value)} /></label>
      <label className="lu-form-label">Team tag<input required pattern="[A-Za-z0-9]{2,6}" maxLength={6} className="lu-field uppercase" placeholder="2–6 letters or numbers" value={form.tag} onChange={e => change("tag", e.target.value.toUpperCase())} /></label>
      <label className="lu-form-label sm:col-span-2">Game<GameHubPicker required value={game} onChange={setGame} /></label>
      <label className="lu-form-label">Platform<select className="lu-field" value={form.platform} onChange={e => change("platform", e.target.value)}>{["PC","PlayStation","Xbox","Nintendo Switch","Mobile","Cross-platform"].map(item => <option key={item}>{item}</option>)}</select></label>
      <label className="lu-form-label">Region<select className="lu-field" value={form.region} onChange={e => change("region", e.target.value)}>{["North America","South America","Europe","Asia","Oceania","Africa","Global"].map(item => <option key={item}>{item}</option>)}</select></label>
      <label className="lu-form-label">Join policy<select className="lu-field" value={form.join_policy} onChange={e => change("join_policy", e.target.value)}><option value="open">Open join</option><option value="apply">Captain approves applications</option><option value="invite">Closed roster</option></select></label>
      <label className="lu-form-label">Roster size<input required type="number" min={2} max={100} className="lu-field" value={form.member_limit} onChange={e => change("member_limit", Number(e.target.value))} /></label>
      <label className="lu-form-label">Motto<input maxLength={160} className="lu-field" value={form.motto} onChange={e => change("motto", e.target.value)} /></label><label className="lu-form-label">Recruiting roles<input maxLength={160} className="lu-field" value={form.looking_for} onChange={e => change("looking_for", e.target.value)} /></label>
      <label className="lu-form-label sm:col-span-2">About the team<textarea maxLength={2000} rows={4} className="lu-field" value={form.description} onChange={e => change("description", e.target.value)} /></label>
    </div>
    {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    <div className="flex gap-3"><button disabled={busy} className="lu-button lu-button-primary">{busy ? "Creating your team…" : "Create team"}</button><button type="button" className="lu-button" onClick={() => navigate("/teams")}>Cancel</button></div>
  </form>;
}