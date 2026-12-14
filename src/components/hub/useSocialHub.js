import { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { loadRecommendedFriends, rankForNow } from "@/lib/recommendedFriends";
import { rotateDaily, rotationSlot } from "@/lib/dailyRotation";

export default function useSocialHub() {
  const [me, setMe] = useState(null);
  const [events, setEvents] = useState([]);
  const [artists, setArtists] = useState([]);
  const [videos, setVideos] = useState([]);
  const [clicks, setClicks] = useState([]);
  const [people, setPeople] = useState([]);
  // Which six-hour window it is: Suggested Friends leads with a fresh handful
  // four times a day, and moves on while the hub stays open.
  const [slot, setSlot] = useState(() => rotationSlot());

  useEffect(() => {
    const timer = setInterval(() => setSlot(rotationSlot()), 60000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    setPeople((prev) => rankForNow(prev, me?.id, slot));
  }, [slot, me?.id]);

  useEffect(() => {
    let active = true;
    (async () => {
      const u = await base44.auth.me().catch(() => null);
      if (!active) return;
      setMe(u);
      try {
        // A pool of the busiest gatherings, led by a different handful each day,
        // so the front of the row is not the same cards every time.
        const agg = await base44.entities.Attendance.aggregate({ groupBy: "event_id", count: true, sort: "-count", limit: 30 });
        const ids = (agg.rows || []).map((r) => r.event_id).filter(Boolean);
        let evs = [];
        if (ids.length) {
          const res = await base44.entities.Event.filter({ id: { $in: ids }, visibility: { $ne: "personal" } }, { limit: 50 });
          evs = res.items;
          const order = new Map(ids.map((id, i) => [id, i]));
          evs.sort((a, b) => (order.get(a.id) ?? 99) - (order.get(b.id) ?? 99));
        } else {
          const res = await base44.entities.Event.filter({ visibility: { $ne: "personal" } }, { sort: "-created_date", limit: 30 });
          evs = res.items;
        }
        if (active) setEvents(rotateDaily(evs, "events").slice(0, 10));
      } catch {
        if (active) setEvents([]);
      }
      try {
        const res = await base44.entities.Event.filter({ category: "artists", visibility: { $ne: "personal" } }, { sort: "-created_date", limit: 30 });
        if (active) setArtists(rotateDaily(res.items, "music").slice(0, 10));
      } catch {
        if (active) setArtists([]);
      }
      try {
        const res = await base44.entities.Video.filter({}, { sort: "-created_date", limit: 20 });
        if (active) setVideos(res.items);
      } catch {
        if (active) setVideos([]);
      }
      try {
        const res = await base44.entities.Click.filter({}, { sort: "-member_count", limit: 10 });
        if (active) setClicks(res.items);
      } catch {
        if (active) setClicks([]);
      }
      try {
        // Only people with a photo of their own, rotated daily.
        const friends = await loadRecommendedFriends(u);
        if (active) setPeople(friends);
      } catch {
        if (active) setPeople([]);
      }
    })();
    return () => { active = false; };
  }, []);
  const removePerson = (id) => setPeople((prev) => prev.filter((p) => p.id !== id));
  return { me, events, artists, videos, clicks, people, removePerson };
}