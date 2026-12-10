// One place decides which category — and therefore which map pin — an event
// gets. The title is read first because it names the thing most plainly, then
// the description, then whatever a source called it.
export const CATEGORY_IDS = [
  "sports", "daycare", "professional", "drinks", "kids", "barbecue",
  "automotive", "resource_fairs", "activities", "parties", "birthday",
  "christmas", "religious", "family", "artists", "local_sale",
];

const RULES: Array<[RegExp, string]> = [
  [/\bchristmas|holiday market|tree light(ing)?|santa|nutcracker|gingerbread|winter (wonderland|fest)|advent\b/i, "christmas"],
  [/\bbirthday|b-day|bday\b/i, "birthday"],
  [/\bday ?care|playgroup|toddler|preschool|parent (and|&) me|mommy (and|&) me|stay (and|&) play|nursery|baby (class|gym)\b/i, "daycare"],
  [/\bbbq\b|barbecue|barbeque|cook-?out|cook-?off|brisket|rib ?fest|smokehouse|pitmaster|grill ?(off|fest)/i, "barbecue"],
  [/\bcar (show|meet|meetup|club|cruise|parade)|cars (and|&) coffee|auto(motive)? (show|expo|swap)|motorcycle|truck (show|meet|pull)|classic car|hot rod|monster truck/i, "automotive"],
  [/\bwine|beer|brewery|brewfest|taproom|cocktail|happy hour|whisk(e)?y|spirits|bar crawl|pub crawl|distillery|mead|sake tasting|wine walk|cider/i, "drinks"],
  [/\bkids?\b|children'?s?\b|youth|tween|storytime|story time|puppet|lego|scouts?\b|teen night/i, "kids"],
  [/\bfamily\b|all[- ]ages|petting zoo|carnival|county fair|state fair|circus|hayride|pumpkin patch|egg hunt|touch-a-truck/i, "family"],
  [/\b5k\b|\b10k\b|half marathon|marathon|triathlon|\bgame\b|\bmatch\b|tournament|league\b|basketball|football|baseball|soccer|hockey|volleyball|tennis|pickleball|golf|wrestling|boxing|\brodeo\b|derby\b|\brace\b|cycling|yoga|fitness|boot ?camp|hike|climb|run club|open run/i, "sports"],
  [/\bconcert|live music|\bband\b|\bdj\b|symphony|orchestra|philharmonic|opera|choir|open mic|art (show|walk|fair|exhibit|night)|gallery|exhibit|museum|theat(re|er)|musical|comedy|improv|\bfilm\b|cinema|poetry|dance (performance|show|company)/i, "artists"],
  [/\bnetwork(ing)?|conference|summit|business|career|job fair|hiring|seminar|\bexpo\b|startup|entrepreneur|leadership|professional|coworking|pitch night|small business/i, "professional"],
  [/\bchurch|worship|prayer|\bfaith\b|bible|\bmass\b|temple|synagogue|mosque|gospel|ministry|revival|fellowship|blessing|candlelight service|hanukkah|eid\b/i, "religious"],
  [/\bresource fair|community resource|health fair|services fair|assistance|food (bank|pantry)|blood drive|vaccin|clinic|screening|outreach|benefits|utility help|housing help|legal aid/i, "resource_fairs"],
  [/\bflea market|yard sale|garage sale|farmers'? market|craft fair|vendor market|swap meet|estate sale|book sale|pop-?up market|antique|thrift|consignment|makers market|night market|artisan market/i, "local_sale"],
  [/\bparty\b|nightlife|club night|dance party|\brave\b|drag (show|brunch)|block party|warehouse party|mixer\b|singles\b|after ?party/i, "parties"],
  [/\btrivia|bingo|karaoke|game night|board game|pub quiz|paint (and|&) sip|cook(ing)? class|workshop|class\b|tour\b|meetup|social\b|gathering|picnic|festival|\bfair\b|\bfest\b|market/i, "activities"],
];

// The last rule is the catch-all: it may only be reached once no specific kind
// of event has been recognised, so a plain word like "market" in a title can
// never outrank a description that says exactly what the event is.
const SPECIFIC = RULES.slice(0, -1);

export function classifyEvent(title = "", description = "", hint = "") {
  const name = String(title || "");
  const body = `${title} ${description}`;
  for (const [pattern, id] of SPECIFIC) if (pattern.test(name)) return id;
  for (const [pattern, id] of RULES) if (pattern.test(body)) return id;
  const said = String(hint || "").toLowerCase().trim();
  if (CATEGORY_IDS.includes(said)) return said;
  return "activities";
}