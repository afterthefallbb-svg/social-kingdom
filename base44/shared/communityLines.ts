/*
 * The community's voice. Most posts are ordinary life, small jokes and the odd
 * question, with a heavier day showing up every so often (about one in fifteen)
 * and no fixed order, so the feed never reads like a script or an ad board.
 */

export type Line = (city: string) => string;

const LIGHT: Line[] = [
  () => `Told myself I'd go to the gym at 6. It's 8 and I'm watching a man build a shed on YouTube.`,
  () => `My cat has decided 4am is the correct time to practice parkour.`,
  () => `Went to the store for milk. Came home with a plant, three candles and no milk.`,
  () => `If anyone needs me I'll be pretending my laundry doesn't exist.`,
  () => `Made a to-do list and immediately felt like I'd finished it. Great system.`,
  () => `The barista spelled my name so wrong it's basically a new identity. Starting over.`,
  () => `I have 47 unread emails and 0 plans to read them.`,
  () => `My houseplant survived a whole month. I'd like to thank no one but myself.`,
  () => `Just spent 25 minutes looking for my phone with my phone.`,
  () => `Two hours into "I'll just watch one episode" and I'm on season two.`,
  () => `The weather app said 10% chance of rain. It has been raining for three hours.`,
  () => `Someone at the gym asked if I was using the machine. I said yes. I was not.`,
  () => `I pack for a weekend like it's a two week expedition.`,
  () => `Tried a 15 minute recipe. Took 50 minutes. Tasted like 6.`,
  () => `My dog judges my cooking and he eats garbage.`,
  () => `Organized my closet, found three shirts I've never worn and a charger from 2014.`,
  () => `Drove 20 minutes to the wrong address. The right one was next door to my apartment.`,
  (c) => `Every group chat has one person who replies "lol" six hours later. In ${c} it's me. I'm that person.`,
  () => `Confidence is ordering a drink you can't pronounce and hoping for the best.`,
  () => `The self checkout just accused me of stealing a bag of grapes. Rude.`,
  () => `My ambition today extends to moving the laundry from the dryer to the bed.`,
  () => `Told my friend I'd be there in 10. I was leaving my house in 10.`,
  () => `Someone brought donuts to work and I'd like to formally thank the universe.`,
  () => `I don't have hobbies, I have tabs open.`,
  () => `Walked into a glass door in front of a full coffee shop. My legacy is sealed.`,
  () => `Made soup from scratch. It's fine. It's just soup. I'm proud anyway.`,
];

const DAILY: Line[] = [
  (c) => `Coffee run before work and the line was out the door. ${c} really wakes up early.`,
  () => `Went for a walk after work and the sky was unreal tonight.`,
  () => `Farmers market haul: peaches, flowers, and too much bread.`,
  () => `Sunday reset: groceries, laundry, and pretending I'm organized.`,
  () => `Rainy day, movie marathon, zero guilt.`,
  () => `Trying to get back into the gym and it is going okay-ish.`,
  () => `Little coffee shop on the corner has the best cinnamon rolls. Not exaggerating.`,
  () => `New week, same goal: actually leave the house.`,
  () => `Someone please explain why every good brunch place closes at 2.`,
  () => `Meal prepped for the week and now I'm eating all of it tonight.`,
  () => `Finally unpacked the last box from the move. Only took three months.`,
  () => `Sunset hike with the dog. He made more friends than I did.`,
  () => `Long week. Blanket, tea, one very bad movie.`,
  () => `Took the long way home just to keep the music going.`,
  () => `Cooked dinner for friends and destroyed the kitchen. Worth it.`,
  () => `Got talked into a 7am hike. Pray for me.`,
  () => `Spent the afternoon at the library because my wifi is a suggestion.`,
  () => `Sat on my porch and did absolutely nothing. Highly recommend.`,
  () => `My body still refuses to accept that the clocks changed.`,
  () => `Washed my car and it immediately rained. You're welcome, everyone.`,
  () => `First time making bread. The kitchen looks like a flour crime scene.`,
  () => `Took my nephew to the park and he wore me out in an hour.`,
  () => `Rearranged my living room at 11pm because I couldn't sleep. It's better now.`,
  () => `New coffee order: oat milk, extra shot, small existential crisis.`,
  () => `Took the bus for the first time in years. Forgot how much I like watching the city go by.`,
  () => `Cleaned out my car and found a parking receipt from March.`,
  () => `Made it through the whole week without ordering takeout. Barely.`,
];

const ASK: Line[] = [
  () => `Anyone know a good spot for a quiet drink around here? Bonus points if it's not too loud.`,
  () => `Looking for a workout buddy, mornings, nothing crazy. Anyone?`,
  () => `Who's got a dentist they actually like? Mine lectures me.`,
  () => `Anybody else free Saturday? Thinking of finding something on the map.`,
  () => `Best margarita in town. Go.`,
  () => `Where do people go on a Tuesday when everything's closed?`,
  () => `Anyone got a mechanic they trust? Mine retired.`,
  () => `Who else is new here and trying to make friends without it being weird?`,
  () => `Looking for a running group that won't leave me in the dust.`,
  () => `Anyone know if the night market is still happening this month?`,
  () => `Need a haircut that doesn't cost $80. Asking for me.`,
  () => `Does anyone else work from cafes and feel guilty hogging a table all afternoon?`,
  () => `Where's the best place to watch the game around here?`,
  () => `Anyone know a good place to volunteer on weekends?`,
];

const NIGHT: Line[] = [
  () => `Went out last night and somehow ended up singing karaoke at midnight. No regrets.`,
  () => `My friend dragged me to a rooftop thing and I had the best time.`,
  () => `Big fan of a plan that turns into a whole night.`,
  () => `Anyone going to any of the parties coming up? I hate walking in alone.`,
  () => `Just RSVP'd to my first thing on here. Nervous in a good way.`,
  () => `Nothing beats a patio, a cold drink, and people watching.`,
  () => `Hosting my first get together this month and I'm nervous but excited.`,
  () => `Live music at a tiny bar, ten people, absolutely perfect night.`,
  () => `Got pulled onto a dance floor I had no business being on. Worth it.`,
  () => `Dinner turned into drinks turned into 2am diner food. Classic.`,
  () => `Caught a show downtown on a whim. Best $15 I've spent all year.`,
  () => `Somebody convince me to go out tonight instead of staying in.`,
  () => `Three day weekend energy already. What's everyone doing?`,
  () => `Went to a birthday thing where I knew one person. Left with five new numbers.`,
  () => `First time going to one of the meetups here. Ended up staying three hours.`,
  () => `Quiet drink turned into a whole crew by the end of the night. That's the good stuff.`,
];

// The heavier days. Real, quiet, and never staged: about one post in fifteen.
const HEAVY: Line[] = [
  () => `Today would've been my grandma's birthday. Made her lemon cake anyway and ate most of it.`,
  () => `Got laid off this morning. Not sure what's next yet, just trying to stay calm about it.`,
  () => `My dog's been gone three weeks and I still look for him at the door when I get home.`,
  () => `Six months in this city and I still spend most Friday nights alone. Not looking for pity, just being honest.`,
  () => `My best friend moves across the country on Sunday. Trying not to be dramatic about it and failing.`,
  () => `Some days the noise in my head is louder than the city. Today is one of those days.`,
  () => `Called my mom just to hear her voice. Didn't tell her why.`,
  () => `Two years since my dad passed. Some days are fine. Today isn't.`,
  () => `Sat in my car outside my apartment for 20 minutes because I didn't want to go into an empty place.`,
  () => `My sister's wedding is next month and I still can't afford the flight. Feeling like a bad sibling.`,
  () => `Went through old photos tonight. Shouldn't have. Now I'm sad and it's midnight.`,
  () => `Nobody tells you how quiet dinner gets after you move away.`,
  () => `We broke up in the spring and I'm still finding his sweatshirts in my drawers.`,
  () => `Lost my job and my apartment in the same month. Couch surfing and keeping my chin up.`,
  () => `Everyone keeps asking if I'm okay. I keep saying yes. Working on making that true.`,
  () => `Went to the beach alone today. It was beautiful and it was lonely and both are true.`,
];

const BUCKETS: { weight: number; lines: Line[] }[] = [
  { weight: 30, lines: LIGHT },
  { weight: 34, lines: DAILY },
  { weight: 14, lines: ASK },
  { weight: 16, lines: NIGHT },
  { weight: 6, lines: HEAVY },
];

// Scrambles a running counter so the order never looks like a rotation.
function hash(n: number): number {
  let x = (n + 0x9e3779b9) | 0;
  x = Math.imul(x ^ (x >>> 16), 0x85ebca6b);
  x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35);
  return (x ^ (x >>> 16)) >>> 0;
}

export function postLine(seed: number, city = ""): string {
  const h = hash(Math.trunc(seed) || 0);
  const total = BUCKETS.reduce((sum, b) => sum + b.weight, 0);
  let roll = h % total;
  let bucket = BUCKETS[1].lines;
  for (const b of BUCKETS) {
    if (roll < b.weight) {
      bucket = b.lines;
      break;
    }
    roll -= b.weight;
  }
  return bucket[hash(h) % bucket.length](city);
}