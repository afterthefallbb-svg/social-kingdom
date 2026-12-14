import moment from "moment";
import { getCategory } from "@/lib/categories";
import { spreadCovers } from "@/lib/coverPhotos";
import { STREAM_SAMPLES, EVENT_SAMPLES, ARTIST_SAMPLES, CLIQ_SAMPLES, withSamples } from "@/lib/hubSamples";
import { eventPhoto, hasSubjectPhoto } from "@/lib/eventPhoto";

export default function hubItems({ events, artists, videos, clicks, people = [], me }, navigate) {
  // The photo shows what the event's own title names, so a bridge run is never
  // pictured with a track runner.
  const mapEvent = (e) => ({ id: e.id, label: e.title, image: eventPhoto(e), photoLocked: hasSubjectPhoto(e), category: e.category, emoji: getCategory(e.category).emoji, meta: e.start_time ? moment(e.start_time).format("MMM D · h:mm A") : "View event", onClick: () => navigate(`/event/${e.id}`) });
  // Sample tiles top the row up to a full set; tapping one opens that category.
  const pad = (items, samples, to, prefix) =>
    withSamples(items, samples, prefix).map((r) => (r.isSample ? { ...r, onClick: () => navigate(to) } : r));
  const rows = {
    stream: pad(videos.map((v) => ({ id: v.id, label: v.caption || v.user_name || "Video", image: v.thumbnail, kind: "stream", emoji: "🎬", isVideo: true, author: v.user_name, avatar: v.user_avatar, likes: v.likes || 0, views: v.views || 0, time: v.created_date ? moment(v.created_date).fromNow() : "" })), STREAM_SAMPLES, "/browse/videos", "s"),
    events: pad(events.map(mapEvent), EVENT_SAMPLES, "/browse/events", "e"),
    artists: pad(artists.map((e) => ({ ...mapEvent(e), kind: "artists" })), ARTIST_SAMPLES, "/browse/artists", "a"),
    cliqs: pad(clicks.map((c) => ({ id: c.id, label: c.name, image: c.avatar_url, kind: "cliqs", emoji: "👥", meta: `${(c.member_count || 0).toLocaleString()} members`, onClick: () => navigate(`/clicks/${c.id}`) })), CLIQ_SAMPLES, "/browse/cliqs", "c"),
    // People already on the app — the first pass at recommended friends.
    people: people
      // Every public member is a possible friend, so the row scrolls through all of them.
      .filter((u) => u.id && u.id !== me?.id && u.public_profile !== false)
      .map((u) => ({
        id: u.id,
        label: u.full_name || "Member",
        full_name: u.full_name || "Member",
        avatar_url: u.avatar_url,
        image: u.avatar_url,
        kind: "friends",
        meta: u.location || "On Social Kingdom",
        // A community profile opens straight into a chat with her; a member
        // opens their profile.
        onClick: () => navigate(u.is_persona ? `/messages?chat=${u.id}` : `/profile/${u.id}`),
      })),
  };
  // One shared set keeps the whole page free of repeats: no photo shows twice
  // across the rows, and people keep their own avatars.
  const used = new Set();
  return {
    ...rows,
    stream: spreadCovers(rows.stream, used),
    events: spreadCovers(rows.events, used),
    artists: spreadCovers(rows.artists, used),
    cliqs: spreadCovers(rows.cliqs, used),
  };
}