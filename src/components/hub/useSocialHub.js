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
    // Every row asks for its own data at the same time and fills in the moment
    // its answer lands, so the hub is never waiting on one row after another.
    const load = (work, apply, empty) => {
      work()
        .then((value) => { if (active) apply(value); })
        .catch(() => { if (active) empty(); });
    };

    (async () => {
      const u = await base44.auth.me().catch(() => null);
      if (!active) return;
      setMe(u);

      // A pool of the busiest gatherings, led by a different handful each day,
      // so the front of the row is not the same cards every time.
      load(async () => {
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
        return evs;
      }, (evs) => setEvents(rotateDaily(evs, "events").slice(0, 10)), () => setEvents([]));

      load(
        () => base44.entities.Event.filter({ category: "artists", visibility: { $ne: "personal" } }, { sort: "-created_date", limit: 30 }),
        (res) => setArtists(rotateDaily(res.items, "music").slice(0, 10)),
        () => setArtists([])
      );

      // TikTok clips lead the Stream row, so they are read first and the rest
      // of the library fills in behind them.
      load(
        () => Promise.all([
          base44.entities.Video.filter({ provider: "tiktok" }, { sort: "-created_date", limit: 20 }).catch(() => ({ items: [] })),
          base44.entities.Video.filter({ provider: { $ne: "tiktok" } }, { sort: "-created_date", limit: 20 }).catch(() => ({ items: [] })),
        ]),
        (res) => setVideos([...(res[0].items || []), ...(res[1].items || [])].slice(0, 20)),
        () => setVideos([])
      );

      load(
        () => base44.entities.Click.filter({}, { sort: "-member_count", limit: 10 }),
        (res) => setClicks(res.items),
        () => setClicks([])
      );

      // Only people with a photo of their own, rotated daily.
      load(
        () => loadRecommendedFriends(u),
        (friends) => setPeople(friends),
        () => setPeople([])
      );
    })();
    return () => { active = false; };
  }, []);
  const removePerson = (id) => setPeople((prev) => prev.filter((p) => p.id !== id));
  return { me, events, artists, videos, clicks, people, removePerson };
}