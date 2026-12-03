import React, { useState } from "react";
import SpotifyPlayer from "@/components/music/SpotifyPlayer";
import SpotifyLinkForm from "@/components/music/SpotifyLinkForm";
import MusicGenres from "@/components/music/MusicGenres";
import { SPOTIFY_GENRES } from "@/components/music/spotifySources";
import HubTopBand from "@/components/hub/HubTopBand";

export default function Music() {
  const [source, setSource] = useState({ ...SPOTIFY_GENRES[0], type: "playlist" });
  return (
    <div className="min-h-screen bg-background pb-28 font-body">
      <HubTopBand label="Music" />
      <div className="mt-5 px-4">
        <p className="text-sm text-muted-foreground">
          Listen with Spotify here. Choose a genre or load a Spotify link, then press Play in the player.
        </p>
        <SpotifyLinkForm onLoadSource={setSource} />
        <SpotifyPlayer key={`${source.type}/${source.id}`} source={source} />
        <MusicGenres genres={SPOTIFY_GENRES} source={source} onSelect={setSource} />
      </div>
    </div>
  );
}