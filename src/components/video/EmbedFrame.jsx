import React, { useEffect, useRef, useState } from "react";
import { Play } from "lucide-react";

/* Official platform players, edge to edge.
   TikTok clips fill the screen, so they are played through TikTok's own embed.
   A tap hands the embed the touch so its own play button always works, and
   asks it to start playing on that same tap. A moment later the embed gives
   the touch back to the feed, so swiping up and down carries on to the next
   clip exactly as it does in TikTok. */
function sendCommand(frame, provider, type) {
  const win = frame?.contentWindow;
  if (!win) return;
  if (provider === "tiktok") {
    win.postMessage({ type, "x-tiktok-player": true }, "*");
    return;
  }
  win.postMessage(
    JSON.stringify({
      event: "command",
      func: type === "play" ? "playVideo" : "pauseVideo",
      args: [],
    }),
    "*"
  );
}

export default function EmbedFrame({ provider, videoId, active, title }) {
  const frameRef = useRef(null);
  const armTimer = useRef(null);
  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [armed, setArmed] = useState(false);

  // Both players announce themselves over the message channel: TikTok with its
  // own player events, YouTube once it answers the listening handshake.
  useEffect(() => {
    const host = provider === "tiktok" ? "tiktok.com" : "youtube.com";
    function onMessage(event) {
      if (!String(event.origin || "").includes(host)) return;
      const data = event.data;
      if (!data || typeof data !== "object") return;
      if (data["x-tiktok-player"] || data.event === "onReady" || data.event === "infoDelivery") {
        setReady(true);
      }
      // Each player reports its own state: TikTok as 1 playing / 2 paused,
      // YouTube as playerState 1 playing / 2 paused.
      if (data["x-tiktok-player"] && data.type === "onStateChange") {
        if (data.value === 1 || data.value === 3) setPlaying(true);
        else if (data.value === 2 || data.value === 0) setPlaying(false);
      }
      if (data.event === "infoDelivery" && typeof data.info?.playerState === "number") {
        setPlaying(data.info.playerState === 1 || data.info.playerState === 3);
      }
    }
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [provider]);

  // Each slide mounts its own player, so it announces itself afresh.
  useEffect(() => {
    setReady(false);
    setArmed(false);
    setPlaying(false);
    clearTimeout(armTimer.current);
  }, [active, videoId]);

  useEffect(() => () => clearTimeout(armTimer.current), []);

  // The clip that has just slid into view starts on its own, the way a TikTok
  // feed does: it is told to play the moment the player answers, and asked
  // again every few moments while it loads so it begins without a delay.
  const playingRef = useRef(false);
  useEffect(() => {
    playingRef.current = playing;
  }, [playing]);

  useEffect(() => {
    if (!active || !ready) return;
    sendCommand(frameRef.current, provider, "play");
    setPlaying(true);
  }, [active, ready, provider]);

  useEffect(() => {
    if (!active) return;
    let tries = 0;
    let timer;
    const kick = () => {
      if (playingRef.current || tries >= 8) return;
      sendCommand(frameRef.current, provider, "play");
      tries += 1;
      timer = setTimeout(kick, 350);
    };
    kick();
    return () => clearTimeout(timer);
  }, [active, videoId, provider]);

  if (!videoId) return null;

  function onTap(e) {
    e.stopPropagation();
    setArmed(true);
    sendCommand(frameRef.current, provider, "play");
    setPlaying(true);
    // The touch returns to the feed shortly after, so a swipe always moves on
    // to the next video.
    clearTimeout(armTimer.current);
    armTimer.current = setTimeout(() => setArmed(false), 2500);
  }

  const origin =
    typeof window !== "undefined" ? encodeURIComponent(window.location.origin) : "";
  const src =
    provider === "tiktok"
      ? `https://www.tiktok.com/player/v1/${videoId}?autoplay=1&loop=1&controls=0` +
        `&progress_bar=0&play_button=0&volume_control=0&fullscreen_button=0` +
        `&music_info=0&description=0&rel=0&native_context=1`
      : `https://www.youtube.com/embed/${videoId}` +
        `?playsinline=1&rel=0&modestbranding=1&enablejsapi=1&autoplay=1` +
        (origin ? `&origin=${origin}` : "");

  return (
    <div className="relative h-full w-full overflow-hidden bg-black">
      <iframe
        ref={frameRef}
        key={`${videoId}-${active ? "active" : "idle"}`}
        src={src}
        title={title || (provider === "tiktok" ? "TikTok video" : "YouTube video")}
        className={`absolute inset-0 h-full w-full border-0 ${armed ? "" : "pointer-events-none"}`}
        allow="autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen"
        allowFullScreen
        referrerPolicy="strict-origin-when-cross-origin"
        loading={active ? "eager" : "lazy"}
        onLoad={() => {
          // Both players start on their own as soon as they load, so the clip
          // is already playing and its play prompt stays out of the way.
          if (active) setPlaying(true);
          if (provider === "youtube") {
            frameRef.current?.contentWindow?.postMessage(
              JSON.stringify({ event: "listening", id: 1, channel: "widget" }),
              "*"
            );
          }
        }}
      />
      {/* While the feed holds the touch, this layer catches every tap and
          leaves every swipe to the feed underneath. */}
      {!armed && (
        <button
          type="button"
          onClick={onTap}
          className="absolute inset-0 z-10 flex items-center justify-center"
          aria-label={playing ? "Video controls" : "Play video"}
        >
          {!playing && (
            <span className="flex items-center gap-2 rounded-full bg-black/55 px-4 py-2.5 text-sm font-semibold text-white backdrop-blur-sm">
              <Play size={16} className="fill-white" />
              Tap to play
            </span>
          )}
        </button>
      )}
    </div>
  );
}