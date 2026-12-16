import React, { useMemo, useState } from "react";
import { Image } from "@/components/ui/image";
import { AVATARS, AVATAR_GROUPS, AVATAR_FRAMES, avatarFor, FRAME_CLASSES } from "@/components/levelup/avatarPresets";

export default function AvatarPicker({ value, onChange }) {
  const [group, setGroup] = useState("all");
  const [query, setQuery] = useState("");
  const choices = useMemo(() => AVATARS.filter(item => (group === "all" || item.group === group) && item.label.toLowerCase().includes(query.toLowerCase())), [group, query]);
  return (
    <div className="grid items-start gap-6 md:grid-cols-[14rem_minmax(0,1fr)]">
      <div className="lu-panel text-center">
        <Image src={avatarFor(value.avatar_key).url} alt="Your gamer avatar preview" className={`mx-auto aspect-square w-full rounded-3xl border-2 ${FRAME_CLASSES[value.frame] || FRAME_CLASSES.cobalt}`} />
        <h2 className="mt-4 text-lg font-bold">{value.handle || "Your player"}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{avatarFor(value.avatar_key).label}</p>
        <button type="button" className="lu-button mt-4 w-full" onClick={() => onChange({ avatar_key: AVATARS[Math.floor(Math.random() * AVATARS.length)].id })}>Surprise me</button>
      </div>
      <div className="space-y-5">
        <div className="flex flex-wrap gap-2"><input aria-label="Search avatar species" className="lu-field min-w-0 flex-1" placeholder="Search species or characters" value={query} onChange={event => setQuery(event.target.value)} /><select aria-label="Avatar family" className="lu-field w-auto capitalize" value={group} onChange={event => setGroup(event.target.value)}>{AVATAR_GROUPS.map(item => <option key={item} value={item}>{item === "all" ? "All families" : item}</option>)}</select></div>
        <div className="grid max-h-[30rem] grid-cols-3 gap-2 overflow-y-auto p-1 sm:grid-cols-4 lg:grid-cols-6">
          {choices.map(item => <button type="button" key={item.id} aria-pressed={value.avatar_key === item.id} onClick={() => onChange({ avatar_key: item.id })} className={`overflow-hidden rounded-xl border-2 text-left ${value.avatar_key === item.id ? "border-primary bg-primary/10" : "border-border bg-card"}`}><Image className="aspect-square w-full" src={item.url} alt={item.label} /><span className="block p-2 text-xs leading-snug">{item.label}</span></button>)}
        </div>
        {!choices.length && <p className="text-sm text-muted-foreground">No characters match that search.</p>}
        <fieldset><legend className="mb-2 text-sm font-semibold">Avatar frame</legend><div className="flex flex-wrap gap-2">{AVATAR_FRAMES.map(frame => <button type="button" key={frame} aria-pressed={value.frame === frame} onClick={() => onChange({ frame })} className={`lu-button capitalize border-2 ${FRAME_CLASSES[frame]} ${value.frame === frame ? "bg-muted" : ""}`}>{frame}</button>)}</div></fieldset>
      </div>
    </div>
  );
}