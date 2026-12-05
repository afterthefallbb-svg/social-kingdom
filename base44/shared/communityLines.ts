/*
 * The community's voice. Real people, real detail: quick one-liners, small
 * stories worth reading, questions that start conversations, nights out and
 * quiet wins — with a heavier day showing up every so often (about one in
 * fifteen) and no fixed order, so the feed never reads like a script.
 */

export type Line = (city: string) => string;

const SNAP: Line[] = [
  () => `My landlord said the washer is "on its way." That was in September.`,
  () => `Third time this week I've said "let me check my calendar" about a calendar I never open.`,
  () => `The gym at 5pm is just a very expensive group hug.`,
  () => `Paid $7 for a coffee that tasted like a decision I regret.`,
  () => `My neighbor has been mowing the same patch of lawn for 40 minutes. I need to know his story.`,
  () => `Nothing humbles you like a toddler telling you you're doing it wrong.`,
  () => `There is no version of me that remembers to bring a reusable bag.`,
  () => `Heard my own voice in a voice note and I need a moment.`,
  () => `The dog got out, made it two houses down, and came back when I shook the treat bag. Loyalty.`,
  () => `Someone in this building is playing the same three songs and I've started to like them.`,
  () => `My phone says I walked 200 steps today. Those were to the fridge.`,
  () => `I've been "about to leave" for 45 minutes. This is a lifestyle now.`,
  () => `The self checkout asked if I wanted a receipt. Said no to a piece of paper and felt powerful.`,
  () => `Found a $20 in an old jacket. Most money I've made all week and I'm thrilled.`,
  () => `Menu had 60 items. I ordered the same thing I always order.`,
  () => `Every plant I own is thriving. Every plant I own is also plastic. Progress.`,
  () => `Traffic was so bad I finished a podcast and had time to think about my life choices.`,
  () => `My alarm went off at 6:15. I made a deal with it. I lost.`,
  () => `Told my mom I'd call her back in five minutes. That was Tuesday.`,
  () => `Watched a 20 minute video on how to boil an egg. Confidence: unchanged.`,
];

const STORY: Line[] = [
  () => `Took a wrong turn on my run and found a little market I've walked past a hundred times. Bought peaches from a guy who's been there 22 years, and he told me which stall to hit next week. Best wrong turn in a while.`,
  () => `Spent Sunday helping my sister move. Four flights of stairs, no elevator, and somehow she still had the energy to reorganize the kitchen at 10pm. We ate pizza on the floor. Would do it again.`,
  () => `My car died on the way home and a guy in a truck sat with me for 40 minutes until the tow came. Wouldn't take gas money, wouldn't take my number to say thanks. People are mostly good.`,
  () => `Cooked dinner for my parents in my own place for the first time. My dad inspected the cabinets, my mom rearranged my shelves, and they both had seconds. That's a win.`,
  () => `Signed up for a pottery class on a whim. My first bowl looks like a very sad hat. Going back next week anyway.`,
  () => `Took my niece to the aquarium. She asked the staff about 40 questions and now she wants to be a marine biologist. She's six.`,
  () => `Met up with someone I hadn't seen since college. We talked for four hours and only stopped because they were stacking chairs. Nothing had changed.`,
  () => `Woke up at 4am for a hike and almost turned around when it started raining. The clouds broke right at the summit. Worth the wet socks.`,
  () => `Finally asked my neighbor about the motorcycle in his garage. Ended up in his workshop for two hours hearing how he restored it. I know nothing about bikes and loved every minute.`,
  () => `My roommate and I committed to a no-takeout month. Night three we made a stir fry so bad we ate cereal for dinner. Still counting it as a win.`,
  () => `Went to a friend's birthday and got pulled into trivia. We lost by one point to a table of retirees who knew everything about 1970s television.`,
  () => `Drove out to see the leaves and got stuck behind a tractor for 20 minutes. Ended up talking to the farmer, who gave us two apples and directions to a spot with nobody around. Best detour.`,
  () => `My grandma taught me her dumpling recipe over the phone. Three calls, two failed batches and a lot of yelling about dough texture. Nailed it on the fourth.`,
  () => `Started the day with a flat tire and ended it on a rooftop with people I'd met three hours earlier. Life is weird like that.`,
  () => `Adopted a senior dog from the shelter. He slept for 14 hours, ate everything in sight, and now he snores next to me on the couch. Best decision I've made in years.`,
  () => `Tried to fix the sink myself and made it worse. The plumber was nice about it and only laughed once. Lesson learned, sort of.`,
  () => `Went to my first book club. I was the only one who hadn't finished the book. Stayed for the snacks and the gossip. Going back.`,
  () => `My little brother asked me to teach him to drive. Fifteen minutes in he hit a curb and I apologized to the curb. We're both fine.`,
  () => `Had a whole plan to be productive this weekend. Spent it helping a friend paint her apartment instead. Music up, pizza after, paint on my elbows. No regrets.`,
  () => `Walked past a garage sale and left with a lamp, a cookbook from 1978 and a stranger's life story. Ten dollars well spent.`,
  () => `The power went out on my block for three hours. Everyone ended up on the sidewalk talking like we'd known each other for years. Almost a shame when it came back.`,
  (c) => `Took the bus across ${c} just to see a part of it I'd never bothered with. Found a bakery, a used bookstore and a bench with the best view of the whole skyline.`,
];

const ASK: Line[] = [
  () => `Best cheap eat in town that isn't a chain. I'll actually go, I promise.`,
  () => `Anyone play pickup basketball? Looking for a game that doesn't take itself too seriously.`,
  () => `Who's got a good barber? Mine moved and I'm one bad haircut away from a hat phase.`,
  () => `Looking for a book club that meets on weeknights and isn't too precious about the books.`,
  () => `Anyone know a trail that's good for a beginner who owns exactly one pair of sneakers?`,
  () => `Where do you take someone from out of town who thinks this city is boring?`,
  () => `Anybody got a mechanic they trust? Mine retired and my car has opinions now.`,
  () => `Who else works from home and would rather do it somewhere with other humans once a week?`,
  () => `Is the new place on Main actually worth the hype? I don't trust the reviews.`,
  () => `Looking for a dog park with a bench and some shade. My dog has standards.`,
  () => `Best place to watch a game that won't cost me $60 for nachos.`,
  () => `Anyone know a beginner pottery or woodworking class? I need a hobby that isn't my phone.`,
  () => `Newish here. What's the one local thing I should do before summer ends?`,
  () => `Who's got a dentist that doesn't make you feel like you've been caught?`,
  () => `Anyone want to split a season of something? I'll show up, I just hate walking in alone.`,
  () => `Where do people go to actually talk instead of shouting over music?`,
  () => `Any good place to volunteer on Saturdays? Preferably with animals.`,
  () => `What's the best thing happening this weekend that isn't a huge crowd?`,
];

const NIGHT: Line[] = [
  () => `Ended up at a karaoke bar at 1am singing a song I didn't know the words to. The strangers behind me did.`,
  () => `Plans were drinks. Plans became a taco truck at midnight and three new numbers in my phone.`,
  () => `Went to a show on a Tuesday because a friend had a spare ticket. Best night I've had in months.`,
  () => `First time hosting a dinner party in the new place. Burned the bread, nailed the pasta, nobody left until 1am.`,
  () => `Rooftop, cheap wine, terrible playlist, perfect night.`,
  () => `Went out planning to be home by 10. Got home at 2 and I regret nothing except the parking ticket.`,
  () => `Somebody at the bar recognized me from a class I took two years ago. We closed the place down catching up.`,
  () => `Live music at a tiny bar with maybe fifteen people in it. Felt like a secret.`,
  () => `Talked my way into a neighborhood block party and left with a plate of someone's grandmother's cooking.`,
  () => `A dance floor at a wedding is the only place I have zero self-awareness and full confidence.`,
  () => `A quiet drink turned into a whole crew and a plan for next weekend. This app is dangerous.`,
  () => `Walked into a place alone, left with a group chat I can't keep up with. Good trade.`,
  () => `Two hours of dancing and my knees have filed a formal complaint.`,
  () => `Took the long way home from dinner just to keep the night going a little longer.`,
  () => `Third time this month I've said "last one" and meant it about as much as usual.`,
];

const WIN: Line[] = [
  () => `Ran my first 10k this morning. Slow, sweaty, and I've told everyone I've seen since.`,
  () => `Three months of showing up at the gym and I finally did a pull-up. One. But it counted.`,
  () => `Finally paid off my credit card. Celebrating with a walk and absolutely nothing else.`,
  () => `Got the job. Still in shock, haven't told my mom yet because I want to see her face.`,
  () => `First week in the new place and I already know the barista's name and the shortcut to work.`,
  () => `Cooked something from a cookbook without setting off the smoke alarm. New skill unlocked.`,
  () => `Slept eight hours for the first time in a month. Feel like a new person.`,
  () => `My sourdough starter has a name and a schedule now. I've never been this consistent about anything.`,
  () => `Went a whole week without ordering food. My wallet and my ego are both pleased.`,
  () => `Finished the book I've been "reading" since January. Took a photo of the last page like a dork.`,
  () => `Asked for the raise. Got most of it. Practiced in the mirror and everything.`,
  () => `Got through my first week of the new routine. Small thing, big deal to me.`,
  () => `My little side project got its first paying customer. Twenty dollars and I'm framing the receipt.`,
  () => `First time growing tomatoes and I got two. Not a lot. But I grew them.`,
  () => `Finally organized the garage. Found the drill, the tent and my old guitar. Saturday well spent.`,
  () => `Passed my driver's test on the second try. The first try is not up for discussion.`,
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
  { weight: 20, lines: SNAP },
  { weight: 30, lines: STORY },
  { weight: 14, lines: ASK },
  { weight: 14, lines: NIGHT },
  { weight: 16, lines: WIN },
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

/* A believable spread of reaction counts, drawn fresh for every post: over
   twenty up to just past a thousand, with most posts landing in the high
   hundreds near a thousand, so the feed reads as genuinely busy rather than
   generated. Each post gets its own random count — never a running sequence. */
export function postLikes(_seed?: number): number {
  const roll = Math.random();
  if (roll < 0.08) return 21 + Math.floor(Math.random() * 79); // 21-99
  if (roll < 0.25) return 100 + Math.floor(Math.random() * 300); // 100-399
  if (roll < 0.45) return 400 + Math.floor(Math.random() * 300); // 400-699
  return 700 + Math.floor(Math.random() * 351); // 700-1050
}