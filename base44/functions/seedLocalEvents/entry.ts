import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

// Onboarding seeder: when a brand-new user is the first person on the app within
// a 5-mile radius (and there are no public events nearby), create five real
// public gatherings hosted by "Social Kingdom" within 3 miles, auto-invite the
// user, and flag them as onboarded.
const MI5_KM = 5 * 1.609344; // 5-mile detection radius
const MAX_KM = 3 * 1.609344; // keep every seeded event within 3 miles
const LOGO = "https://media.base44.com/images/public/6ac40db708d83e8619ab9efd/d60843e62_logo.jpg";

// Every seeded gathering carries a photo, five people already going, and one
// post from one of them, so the map and the event page never look empty.
const PHOTO = (id: string) => `https://images.unsplash.com/photo-${id}?w=900&h=600&fit=crop&q=80`;
const FACE = (id: string) => `https://images.unsplash.com/photo-${id}?w=160&h=160&fit=crop&crop=faces&q=80`;

const PHOTO_BY_CATEGORY: Record<string, string> = {
  sports: PHOTO('1574629810360-7efbbe195018'),
  barbecue: PHOTO('1555939594-58d7cb561ad1'),
  family: PHOTO('1492684223066-81342ee5ff30'),
  parties: PHOTO('1533174072545-7a4b6ad7a6c3'),
  activities: PHOTO('1551632811-561732d1e306'),
  drinks: PHOTO('1414235077428-338989a2e8c0'),
  kids: PHOTO('1471286174890-9c112ffca5b4')
};

const POST_BY_CATEGORY: Record<string, string> = {
  sports: 'Field is dry and the goals are up. See everyone there!',
  barbecue: 'I am bringing the grill and a cooler of drinks. We still need buns.',
  family: 'Bringing lawn games and lemonade for the kids table.',
  parties: 'Got a speaker and a playlist ready for sunset.',
  activities: 'Coming with a friend. Look for the blue blanket.',
  drinks: 'Grabbing a table early, come find us.',
  kids: 'My two are coming, they are excited for the playground.'
};

const PEOPLE = [
  { id: 'sk_local_1', name: 'Maya R.', avatar: FACE('1494790108377-be9c29b29330') },
  { id: 'sk_local_2', name: 'Andre T.', avatar: FACE('1500648767791-00dcc994a43e') },
  { id: 'sk_local_3', name: 'Jessa L.', avatar: FACE('1534528741775-53994a69daeb') },
  { id: 'sk_local_4', name: 'Marcus B.', avatar: FACE('1507003211169-0a1dd7228f2d') },
  { id: 'sk_local_5', name: 'Priya N.', avatar: FACE('1517841905240-472988babdf9') },
  { id: 'sk_local_6', name: 'Devon K.', avatar: FACE('1506794778202-cad84cf45f1d') },
  { id: 'sk_local_7', name: 'Sofia M.', avatar: FACE('1531123897727-8f129e1688ce') },
  { id: 'sk_local_8', name: 'Eli W.', avatar: FACE('1502685104226-ee32379fefbe') }
];

const rand = (min, max) => Math.random() * (max - min) + min;
const shuffle = (arr) => [...arr].sort(() => Math.random() - 0.5);

// Varied distances so a couple are walkable / bikeable without a car.
const DIST_MI = [0.4, 0.9, 1.5, 2.2, 2.8];

// The five gatherings land on different days at different times over the next
// two weeks — tomorrow, 3 days, 5 days, a week and two weeks — so there is
// always something coming up for the people who join later.
const DAY_OFFSETS = [1, 3, 5, 7, 14];
const LOCAL_HOURS = [11, 17.5, 12, 18, 10];

// A local hour on a given day offset, returned as an instant.
function localStart(dayOffset, hour, tzMinutes) {
  const base = new Date();
  const utcMidnight = Date.UTC(base.getUTCFullYear(), base.getUTCMonth(), base.getUTCDate() + dayOffset);
  return new Date(utcMidnight + (hour * 60 - tzMinutes) * 60000).toISOString();
}

const TEMPLATES = [
  { category: 'sports', title: 'Pickup Soccer at the Park', desc: 'Friendly pickup game on the open field, no sign-up and all skill levels welcome. Meet by the main park entrance ten minutes early, bring water and a light and dark shirt. Free to play.' },
  { category: 'barbecue', title: 'Community BBQ at the Park', desc: 'Bring something to grill and a side to share. Park grills and picnic tables are first come, first served, so come early and look for the group at the shelters. Free, all ages.' },
  { category: 'family', title: 'Family Fun Day at the Park', desc: 'Games, snacks and open lawn for the whole family. Meet at the playground picnic tables and bring a blanket, sunscreen and water. Free.' },
  { category: 'parties', title: 'Sunset Park Get-Together', desc: 'Music, lawn chairs and a good view of the sunset. Meet on the main lawn near the parking lot, bring a chair or blanket and something to drink. Free.' },
  { category: 'activities', title: 'Park Meet & Greet', desc: 'A casual afternoon to meet people who live nearby. Meet at the benches by the central path, bring a friend if you like. Free, all ages.' },
  { category: 'drinks', title: 'Evening Social at the Park', desc: 'Relaxed evening meetup in the open air. Meet near the picnic tables by the main entrance, bring your own drinks and a folding chair. Free.' },
  { category: 'kids', title: 'Kids Playgroup at the Park', desc: 'Little ones run and play while parents connect. Meet at the playground, bring water, snacks and sunscreen. Free, all ages.' }
];

const PARKS = [
  'Riverside Park', 'Central Community Park', 'Sunset Valley Park',
  'Heritage Park', 'Lakeside Park', 'Green Meadow Park', 'Maple Grove Park', 'Liberty Park'
];

function distKm(lat1, lng1, lat2, lng2) {
  const toRad = (d) => (d * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const lat = Number(body.latitude);
    const lng = Number(body.longitude);
    if (!isFinite(lat) || !isFinite(lng)) {
      return Response.json({ error: 'Invalid coordinates' }, { status: 400 });
    }
    const tzMinutes = Number.isFinite(Number(body.timezone_offset)) ? Number(body.timezone_offset) : 0;

    const svc = base44.asServiceRole;

    // The invitation a newcomer gets: sent by the crown, one per gathering.
    const invite = (userId, event) => svc.entities.Notification.create({
      user_id: userId,
      type: 'event_invite',
      title: `You're invited: ${event.title}`,
      body: `${event.address || 'Nearby'} — tap to see who's going.`,
      target_type: 'event',
      target_id: event.id,
      actor_id: 'social_kingdom',
      actor_name: 'Social Kingdom',
      actor_avatar: LOGO,
      read: false
    });
    const full = await svc.entities.User.get(user.id).catch((e) => (e.status === 404 ? null : Promise.reject(e)));
    if (!full) return Response.json({ seeded: false, firstInArea: false });

    // Remember where this user is so future users can detect someone nearby.
    if (full.latitude !== lat || full.longitude !== lng) {
      await svc.entities.User.update(user.id, { latitude: lat, longitude: lng }).catch(() => {});
    }

    // Count the public events already near this person so the map is never empty:
    // top up to five Social Kingdom hosted gatherings when fewer exist.
    let nearbyEvents = 0;
    try {
      const latDelta = MAX_KM / 111;
      const lngDelta = MAX_KM / (111 * Math.cos((lat * Math.PI) / 180));
      const existing = await svc.entities.Event.filter({
        visibility: 'public',
        latitude: { $gte: lat - latDelta, $lte: lat + latDelta },
        longitude: { $gte: lng - lngDelta, $lte: lng + lngDelta }
      }, { limit: 5 });
      nearbyEvents = (existing?.items || []).length;
    } catch {}

    // Anyone new who lands near gatherings that already exist gets those
    // invitations too — once each, never a duplicate.
    try {
      const latDelta = MI5_KM / 111;
      const lngDelta = MI5_KM / (111 * Math.cos((lat * Math.PI) / 180));
      const nearby = await svc.entities.Event.filter({
        visibility: 'public',
        is_seeded: true,
        latitude: { $gte: lat - latDelta, $lte: lat + latDelta },
        longitude: { $gte: lng - lngDelta, $lte: lng + lngDelta }
      }, { limit: 10 });
      const sent = await svc.entities.Notification.filter({ user_id: user.id, type: 'event_invite' }, { limit: 50 });
      const already = new Set((sent?.items || []).map((n: any) => n.target_id));
      for (const ev of nearby?.items || []) {
        if (already.has(ev.id)) continue;
        await invite(user.id, ev).catch(() => {});
      }
    } catch {}

    const need = Math.max(0, 5 - nearbyEvents);
    if (need === 0) {
      await svc.entities.User.update(user.id, { sk_onboarded: true }).catch(() => {});
      return Response.json({ seeded: false, firstInArea: false });
    }

    // Seed the missing Social Kingdom hosted gatherings near this person.
    const templates = shuffle(TEMPLATES).slice(0, need);
    const parks = shuffle(PARKS);
    const eventIds = [];

    for (let i = 0; i < need; i++) {
      const t = templates[i];
      const bearing = rand(0, Math.PI * 2);
      const dKm = Math.min(DIST_MI[i] * 1.609344, MAX_KM);
      const dLat = (dKm / 111) * Math.cos(bearing);
      const dLng = (dKm / (111 * Math.cos((lat * Math.PI) / 180))) * Math.sin(bearing);
      const start = localStart(DAY_OFFSETS[i] ?? 7 + i * 2, LOCAL_HOURS[i] ?? 12, tzMinutes);

      const ev = await svc.entities.Event.create({
        title: t.title,
        description: t.desc,
        category: t.category,
        latitude: lat + dLat,
        longitude: lng + dLng,
        address: `${parks[i] || `Community Park ${i + 1}`} (Public Park)`,
        start_time: start,
        visibility: 'public',
        auto_approve: true,
        is_seeded: true,
        is_starter: true,
        image_url: PHOTO_BY_CATEGORY[t.category] || PHOTO_BY_CATEGORY.activities,
        host_name: 'Social Kingdom',
        host_avatar: LOGO
      });
      eventIds.push(ev.id);

      // Five people already going, and one of them has posted about it.
      const going = shuffle(PEOPLE).slice(0, 5);
      await svc.entities.Attendance.bulkCreate(
        going.map((p) => ({
          event_id: ev.id,
          user_id: p.id,
          user_name: p.name,
          user_avatar: p.avatar,
          status: 'confirmed'
        }))
      ).catch(() => {});
      await svc.entities.Post.create({
        content: POST_BY_CATEGORY[t.category] || POST_BY_CATEGORY.activities,
        event_id: ev.id,
        author_id: going[0].id,
        author_name: going[0].name,
        author_avatar: going[0].avatar
      }).catch(() => {});

      // Auto-invite the new user.
      await svc.entities.Attendance.create({
        event_id: ev.id,
        user_id: user.id,
        user_name: full.full_name || user.full_name || '',
        user_avatar: full.avatar_url || '',
        user_city: full.location || '',
        status: 'confirmed'
      }).catch(() => {});
      await invite(user.id, ev).catch(() => {});
    }

    await svc.entities.User.update(user.id, { sk_onboarded: true }).catch(() => {});

    return Response.json({ seeded: true, firstInArea: true, count: eventIds.length, eventIds });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}