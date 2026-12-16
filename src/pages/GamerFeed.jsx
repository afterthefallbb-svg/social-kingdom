import React from "react";
import GamerFeedStream from "@/components/levelup/GamerFeed";

export default function GamerFeed() {
  return <div className="lu-container"><div className="mb-6"><p className="lu-eyebrow">The community</p><h1 className="text-3xl font-bold tracking-tight">The gaming feed</h1><p className="mt-2 text-sm text-muted-foreground">Updates, squads, strategies and conversations across Level Up.</p></div><div className="max-w-3xl"><GamerFeedStream /></div></div>;
}