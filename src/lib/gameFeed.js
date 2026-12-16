import { FRIEND_PHOTOS } from "@/lib/friendPhotos";

/* The conversation already going on around a game. Written per genre so a
   shooter feed never talks about towers and a puzzle feed never talks about
   lobbies, and picked per game so two games never show the same thread. */

const hash = (value) => [...String(value || "")].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 99991, 7);

const NAMES = [
  "Maya R.", "Jordan K.", "Andre T.", "Priya S.", "Luis M.", "Chloe B.",
  "Devon P.", "Sofia A.", "Marcus L.", "Nina G.", "Owen H.", "Zara N.",
];

const PHOTOS = [...FRIEND_PHOTOS.women, ...FRIEND_PHOTOS.men];

const LINES = {
  "Battle Royale": [
    "Landed hot, got two kills with a frying pan and still lost the final circle. That is the whole game in one round.",
    "Anyone else drop the same three spots every single match? I have my route and I am not changing it.",
    "Squad fill is either the best night of your week or a comedy show. No in between.",
    "Last circle, one med left, and the storm takes me. I am not okay.",
  ],
  Shooter: [
    "Spent an hour on aim training and still get caught from behind every round. Worth it though.",
    "The new map plays so much faster than the old one. Everything is a fight now.",
    "Nobody talks in voice chat anymore and it makes ranked feel like a job.",
    "That one tap through the smoke is why I keep coming back to this.",
  ],
  Sandbox: [
    "Three hours building a house I will never use. Best three hours of the week.",
    "My friend joined my world and took every piece of iron I owned. We are still friends. Barely.",
    "Started a survival run on hard and the first night nearly ended me.",
    "If you are new: build a bed first, ask questions later.",
  ],
  Survival: [
    "Day four of my run and I have a base, a farm and absolutely no food in it.",
    "Lost everything to a bad jump. Starting again tonight, same seed, better attitude.",
    "Survival mode is so much better with two people. One gathers, one builds, nobody sleeps.",
  ],
  Puzzle: [
    "Stuck on one level for two days and then beat it in my coffee break. Classic.",
    "Does anyone else plan the whole board before making a move or are you all just tapping?",
    "The combos on this one feel so good when they finally chain together.",
    "Played on the train and missed my stop. No regrets.",
  ],
  Casual: [
    "Ten minutes in the queue and I am still here. This game has me.",
    "My whole family plays this now, including my dad, who calls every level 'the hard one'.",
    "Perfect thing to play with a podcast on in the background.",
  ],
  MOBA: [
    "Support main since day one. Nobody thanks you but everyone notices when you are gone.",
    "Five games in a row with the same champion and I am finally not terrible at it.",
    "Ranked is a mental game more than a mechanical one, honestly.",
    "My duo and I have a rule: no queueing after three losses. It has saved our friendship.",
  ],
  Strategy: [
    "Switched up my whole deck and climbed two arenas this week. Feels good.",
    "The counter to that push is so obvious once someone shows you. Learning curve is real.",
    "Anyone got a deck that actually works against the meta right now?",
  ],
  RPG: [
    "Two hundred hours in and I have only just reached the second region. No notes.",
    "Pulled the character I wanted on the last wish. Genuinely screamed.",
    "The soundtrack alone is worth installing this for.",
    "Anyone else just wander instead of doing the quests? The world is too nice to rush.",
  ],
  Adventure: [
    "Found a spot on the map I have never seen in three years of playing. Still surprises me.",
    "Took the long way to the objective on purpose. No regrets.",
  ],
  Sports: [
    "Went 12 games unbeaten and then lost to a kid playing the same team as me. Humbling.",
    "Career mode with a lower league side is the best way to play this, no question.",
    "That last-minute equaliser is why I keep loading this up every night.",
    "Anyone else play the whole season in one sitting? Just me then.",
  ],
  Racing: [
    "Spent all evening on one corner. One corner. Got it though.",
    "The handling on this is so satisfying once you stop fighting it.",
    "Nothing beats a clean overtake on the last lap.",
  ],
  Party: [
    "Six of us in one lobby and it turned into a full evening. This game is a group activity now.",
    "Made a new friend in a public server and we have played every night since.",
    "The chaos is the point. You are not meant to win every round.",
  ],
  Action: [
    "Took the long way around just to see if the city reacts. It does. Every time.",
    "Forty minutes of driving and I did not do a single mission. Best kind of session.",
  ],
  "Open World": [
    "Spent the whole night just exploring and found three places I had never been.",
    "The map is so dense that I keep forgetting what I was meant to be doing.",
  ],
};

const UNIVERSAL = [
  "Who else is on tonight? Looking for people to play with, no mic needed.",
  "Told myself one match. That was four matches ago.",
  "Still the best thing to do after work. Nothing else turns my brain off like this.",
  "Anyone playing this on a console and a phone? Trying to work out which one feels better.",
  "New to this one. What should I know before I make a fool of myself in a lobby?",
];

const TIMES = ["12m", "38m", "1h", "2h", "5h", "9h", "1d", "2d"];

export function feedFor(game) {
  const primary = game.genres[0];
  const pool = [...(LINES[primary] || LINES.Casual), ...UNIVERSAL];
  const start = hash(game.slug) % pool.length;

  return Array.from({ length: 6 }, (_, index) => {
    const line = pool[(start + index) % pool.length];
    const h = hash(`${game.slug}-${index}`);
    const person = h % NAMES.length;
    return {
      id: `${game.slug}-${index}`,
      author: NAMES[person],
      avatar: PHOTOS[(h * 3) % PHOTOS.length],
      text: line,
      likes: 70 + ((h * 7) % 940),
      comments: 3 + (h % 42),
      time: TIMES[h % TIMES.length],
    };
  });
}