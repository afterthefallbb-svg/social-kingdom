import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

/*
 * A community profile answers a new person exactly three times: a hello, one
 * warm second line, then a sign-off. Each profile picks its own words, and
 * after the third line she goes quiet for good — so nobody is ever answered by
 * the same script twice, and no one gets an endless bot.
 */

const GREETINGS = [
  "Hey! 👋 How's your night going?",
  "Hi there! Nice to hear from you 😊",
  "Well hello! Where are you from?",
  "Hey you 👋 what are you up to tonight?",
  "Hi! I was just about to put my phone down, perfect timing.",
  "Hey hey! How's your week been?",
  "Hello 😊 you're up late too huh?",
  "Hi! You found me — what's going on?",
  "Hey there! Tell me something good.",
  "Hi 👋 how's your day treating you?",
  "Hey! I like your energy already.",
  "Hello hello 😊 what are you up to?",
];

const SECONDS = [
  "This app is pretty new but I like it so far — feels different from the others.",
  "Where are you from? I'm out here in the PNW and I'm still finding my spots.",
  "I'm usually out at a patio somewhere with friends, or hiking if the weather plays nice.",
  "Honestly I'm just here to meet people who actually want to do things, not just text forever.",
  "So what do you do for fun? I need new ideas for the weekend.",
  "I've been trying to say yes to more things lately. Went to a rooftop thing last week and it was actually great.",
  "Are you from around here or did you move out this way too?",
  "I'm a coffee in the morning, wine on the patio kind of person. What about you?",
  "What's your week looking like? Mine's been long but good.",
  "I like that. Most people open with something boring 😅",
  "Have you been to any of the events on here yet? I keep seeing stuff pop up.",
  "I'm not on my phone much during the day but I'm around in the evenings.",
];

const GOODBYES = [
  "Sorry, I have to run to the store — I'll talk to you later! 🙂",
  "Okay I really have to go, my friend's waiting on me. Nice talking to you!",
  "Ah I've got to run — I'll message you later, promise 😊",
  "Hey sorry, something came up and I have to head out. Talk soon!",
  "I'm so sorry, I have to run to the store before it closes. I'll talk to you later!",
  "Gotta go, my roommate's dragging me out. It was really nice talking to you 🙂",
  "I have to jump off for a bit — work stuff. Talk to you later!",
  "Alright I need to get going, but I'm glad you messaged 😊",
  "Sorry, heading out the door — let's pick this up later!",
  "I've got to run to the store real quick, but I'll be back on later 😊",
  "Okay I'm off to meet friends, I'll talk to you later!",
  "Sorry to cut it short, I have to run. Hope your night's good 🙂",
];

const hash = (value) => [...String(value || "")].reduce((a, c) => a + c.charCodeAt(0), 0);
const pick = (list, seed) => list[Math.abs(seed) % list.length];

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const { conversation_id, persona_id } = body;
    if (!conversation_id || !persona_id) {
      return Response.json({ error: "conversation_id and persona_id are required" }, { status: 400 });
    }

    // The caller must be in the conversation, and the persona must be the other member.
    const conversation = await base44.entities.Conversation
      .get(conversation_id)
      .catch((e) => (e.status === 404 ? null : Promise.reject(e)));
    if (!conversation) return Response.json({ error: "Not found" }, { status: 404 });
    const members = conversation.member_ids || [];
    if (!members.includes(user.id) || !members.includes(persona_id)) {
      return Response.json({ error: "Forbidden" }, { status: 403 });
    }

    const persona = await base44.asServiceRole.entities.Persona
      .get(persona_id)
      .catch((e) => (e.status === 404 ? null : Promise.reject(e)));
    if (!persona) return Response.json({ error: "Not found" }, { status: 404 });

    // She speaks three times per person, then she is done.
    const already = await base44.asServiceRole.entities.Message
      .count({ conversation_id, sender_id: persona.id })
      .catch(() => 0);
    if (already >= 3) return Response.json({ reply: null, done: true });

    const seed = hash(persona.persona_key || persona.id) + hash(conversation_id) + already * 11;
    const reply = already === 0
      ? pick(GREETINGS, seed)
      : already === 1
        ? pick(SECONDS, seed)
        : pick(GOODBYES, seed);

    await base44.asServiceRole.entities.Message.create({
      conversation_id,
      sender_id: persona.id,
      sender_name: persona.name,
      sender_avatar: persona.avatar_url || "",
      content: reply,
      member_ids: members,
    });
    await base44.asServiceRole.entities.Conversation.update(conversation_id, {
      last_message: reply,
      last_message_at: new Date().toISOString(),
      last_sender_id: persona.id,
    }).catch(() => {});

    return Response.json({ reply, stage: already + 1 });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}