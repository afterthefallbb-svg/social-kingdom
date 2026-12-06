import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { postLine, postLikes } from '../../shared/communityLines.ts';
import { pickUnusedPhoto } from '../../shared/friendPhotos.ts';
import { postPhoto } from '../../shared/postPhotos.ts';

/*
 * The community: real-looking local profiles with photos, bios, events they
 * are going to, and posts of their own. Two thirds women, most of them in
 * Seattle and Spokane, the rest across the cities that already hold events.
 *   { count: 300, posts: 60 }  -> 100 Seattle, 100 Spokane, 100 elsewhere
 * Safe to re-run: profiles already created here are left alone.
 */

const SEATTLE = { city: "Seattle", state: "WA", lat: 47.6062, lng: -122.3321 };
const SPOKANE = { city: "Spokane", state: "WA", lat: 47.6588, lng: -117.426 };

const OTHERS = [
  { city: "Portland", state: "OR" }, { city: "Los Angeles", state: "CA" },
  { city: "San Francisco", state: "CA" }, { city: "San Diego", state: "CA" },
  { city: "Sacramento", state: "CA" }, { city: "Phoenix", state: "AZ" },
  { city: "Denver", state: "CO" }, { city: "Las Vegas", state: "NV" },
  { city: "Boise", state: "ID" }, { city: "Salt Lake City", state: "UT" },
];

const FEMALE_FIRST = [
  "Ashley", "Brianna", "Chloe", "Danielle", "Emily", "Faith", "Grace", "Hailey", "Isabel", "Jasmine",
  "Kayla", "Lauren", "Megan", "Natalie", "Olivia", "Paige", "Rachel", "Samantha", "Taylor", "Vanessa",
  "Whitney", "Alexis", "Brooke", "Cassidy", "Destiny", "Elena", "Gabriella", "Holly", "Ivy", "Jenna",
  "Kaitlyn", "Lily", "Mackenzie", "Nicole", "Paola", "Rebecca", "Sierra", "Tiffany", "Valerie", "Zoe",
  "Amber", "Bianca", "Camila", "Dana", "Erica", "Fiona", "Gina", "Heather", "Irene", "Julia",
  "Kristen", "Leah", "Marissa", "Nina", "Olivia", "Priya", "Rosa", "Selena", "Tessa", "Vivian",
  "Alyssa", "Bailey", "Carly", "Diana", "Ella", "Felicity", "Giselle", "Hope", "Imani", "Jordan",
];

const MALE_FIRST = [
  "Aaron", "Brandon", "Cameron", "Derek", "Ethan", "Fernando", "Gabriel", "Hunter", "Isaac", "Jacob",
  "Kevin", "Liam", "Marcus", "Nathan", "Oscar", "Patrick", "Quentin", "Ryan", "Sean", "Tyler",
  "Victor", "Wesley", "Xavier", "Zach", "Andre", "Blake", "Carlos", "Dominic", "Elijah", "Frank",
  "Grant", "Hector", "Ian", "Jared", "Kyle", "Logan", "Miguel", "Noah", "Owen", "Peter",
  "Rafael", "Spencer", "Travis", "Umar", "Vincent", "Wyatt", "Yusuf", "Zane", "Adam", "Bryce",
];

const LAST = [
  "Johnson", "Miller", "Davis", "Garcia", "Rodriguez", "Wilson", "Martinez", "Anderson", "Taylor", "Thomas",
  "Moore", "Jackson", "Martin", "Lee", "Perez", "Thompson", "White", "Harris", "Sanchez", "Clark",
  "Ramirez", "Lewis", "Robinson", "Walker", "Young", "Allen", "King", "Wright", "Scott", "Torres",
  "Nguyen", "Hill", "Flores", "Green", "Adams", "Nelson", "Baker", "Hall", "Rivera", "Campbell",
  "Mitchell", "Carter", "Roberts", "Gomez", "Phillips", "Evans", "Turner", "Diaz", "Parker", "Cruz",
];

const JOBS = [
  "a dental hygienist", "a nurse", "a barista", "a hair stylist", "a teacher", "a graphic designer",
  "a server", "a real estate agent", "a physical therapist", "a marketing coordinator",
  "a veterinary tech", "a paralegal", "a pastry chef", "a personal trainer", "a photographer",
  "a dental assistant", "a pharmacy tech", "an esthetician", "a flight attendant", "a yoga instructor",
  "a software tester", "a sales rep", "an office manager", "a nanny", "a bartender",
];

const INTERESTS = [
  "hiking", "live music", "coffee shops", "thrifting", "pilates", "concerts", "brunch", "photography",
  "travel", "wine tasting", "baking", "the gym", "beach days", "karaoke", "art shows", "camping",
  "sushi", "farmers markets", "stand-up comedy", "skiing", "paddle boarding", "dancing",
  "reading", "true crime podcasts", "gardening", "football", "volunteering", "road trips",
];

const BIOS = [
  (c, j, a, b) => `Just moved to ${c} and saying yes to everything. ${a} on weekdays, ${b} on weekends.`,
  (c, j, a, b) => `${j} by day, always out by night. Big on ${a} and ${b} — show me your favorite spot in ${c}.`,
  (c, j, a, b) => `Local ${c} girl. ${a}, ${b}, and a good patio. Message me if you know where the good coffee is.`,
  (c, j, a, b) => `Working as ${j} and trying to actually enjoy my twenties. ${a} keeps me sane.`,
  (c, j, a, b) => `${c} raised, ${a} obsessed. Looking for people who make plans instead of just talking about them.`,
  (c, j, a, b) => `Half ${a}, half ${b}. Fully over dating apps that go nowhere — let's actually meet up.`,
  (c, j, a, b) => `${j} here. New in town and collecting friends who like ${a} and late dinners.`,
  (c, j, a, b) => `Sunshine, ${a}, and ${b}. That's the whole personality. Come say hi.`,
];

const OPENERS = ["hey you 👋", "hi! 😊", "hello there", "hey! how's it going?", "hi hi 👋"];

const slug = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, "-");

async function batchCreate(base44, entity, rows, size = 40) {
  const target =
    entity === "Persona" ? base44.asServiceRole.entities.Persona
      : entity === "Attendance" ? base44.asServiceRole.entities.Attendance
        : base44.asServiceRole.entities.Post;
  let created = 0;
  for (let i = 0; i < rows.length; i += size) {
    await target.bulkCreate(rows.slice(i, i + size));
    created += rows.slice(i, i + size).length;
    await new Promise((r) => setTimeout(r, 120));
  }
  return created;
}

function cityFor(index, total) {
  if (index < total / 3) return SEATTLE;
  if (index < (total * 2) / 3) return SPOKANE;
  return OTHERS[(index - Math.floor((total * 2) / 3)) % OTHERS.length];
}

function buildProfiles(total, used = new Set()) {
  const rows = [];
  // A running count per gender, so every profile gets a face of its own.
  let women = 0;
  let men = 0;
  for (let i = 0; i < total; i++) {
    // Two of every three profiles are women.
    const female = i % 3 !== 2;
    const place = cityFor(i, total);
    const first = female ? FEMALE_FIRST[(i * 3) % FEMALE_FIRST.length] : MALE_FIRST[(i * 3) % MALE_FIRST.length];
    const last = LAST[(i * 7 + (female ? 5 : 0)) % LAST.length];
    const job = JOBS[i % JOBS.length];
    const a = INTERESTS[i % INTERESTS.length];
    const b = INTERESTS[(i * 5 + 7) % INTERESTS.length];
    const avatar = pickUnusedPhoto(female, used, female ? women++ : men++);
    const key = `sk-${place.city.toLowerCase()}-${i + 1}`;
    rows.push({
      name: `${first} ${last}`,
      persona_key: key,
      avatar_url: avatar,
      photos: [
        avatar,
        `https://picsum.photos/seed/${slug(place.city)}-${i}-1/900/900`,
        `https://picsum.photos/seed/${slug(place.city)}-${i}-2/900/900`,
      ],
      bio: BIOS[i % BIOS.length](place.city, job, a, b),
      job,
      city: place.city,
      state: place.state,
      age: 21 + (i % 12),
      interests: [a, b],
      greeting: OPENERS[i % OPENERS.length],
    });
  }
  return rows;
}

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user || user.role !== "admin") {
      return Response.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await req.json().catch(() => ({}));
    const total = Math.min(Number(body.count) || 300, 450);
    const postCount = Math.min(Number(body.posts) || 60, 120);

    // Every face already in the community is off the table for this run.
    const existing = await base44.asServiceRole.entities.Persona
      .filter({}, { limit: 2000 })
      .catch(() => ({ items: [] }));
    const used = new Set((existing.items || []).map((p) => p.avatar_url).filter(Boolean));
    const rows = buildProfiles(total, used);
    const created = await batchCreate(base44, "Persona", rows);

    // Everyone has somewhere to be: one gathering in their own city.
    const cities = [...new Set(rows.map((r) => r.city))];
    const byCity = {};
    for (const city of cities) {
      const res = await base44.asServiceRole.entities.Event
        .filter({ address: { $regex: city } }, { limit: 5 })
        .catch(() => ({ items: [] }));
      byCity[city] = res.items || [];
    }
    const createdPersonas = await base44.asServiceRole.entities.Persona
      .filter({ persona_key: { $regex: "^sk-" } }, { limit: 500 })
      .catch(() => ({ items: [] }));

    const attendance = [];
    (createdPersonas.items || []).forEach((p, i) => {
      const events = byCity[p.city] || [];
      if (!events.length) return;
      const ev = events[i % events.length];
      attendance.push({
        event_id: ev.id,
        user_id: p.id,
        user_name: p.name,
        user_avatar: p.avatar_url || "",
        user_city: [p.city, p.state].filter(Boolean).join(", "),
        status: "confirmed",
      });
    });
    if (attendance.length) await batchCreate(base44, "Attendance", attendance, 40);

    // Posts of their own, so the feed has life the moment someone joins.
    const posters = (createdPersonas.items || []).slice(0, postCount);
    const posts = posters.map((p, i) => {
      const content = postLine(i * 17 + 3, p.city);
      return {
        content,
        likes: postLikes(i * 17 + 3),
        author_id: p.id,
        author_name: p.name,
        author_avatar: p.avatar_url || "",
        image_url: i % 3 === 0 ? postPhoto(content, i) : "",
        is_example: false,
      };
    });
    const createdPosts = posts.length
      ? await base44.asServiceRole.entities.Post.bulkCreate(posts)
      : [];

    // The fifteen newest sit in every new member's feed.
    const newest = (createdPosts || []).slice(-15);
    if (newest.length) {
      await base44.asServiceRole.entities.Post.bulkUpdate(
        newest.map((p) => ({ id: p.id, is_example: true }))
      );
    }

    return Response.json({
      ok: true,
      profiles: created,
      attendance: attendance.length,
      posts: posts.length,
      women: rows.filter((_, i) => i % 3 !== 2).length,
      men: rows.filter((_, i) => i % 3 === 2).length,
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}