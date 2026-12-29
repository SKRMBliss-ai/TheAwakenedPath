import { SCENE_SPARKS } from './ideas';
import { isFixing } from './scale';
import { askLines } from './better';

/**
 * Ideas for a Virtual Reality scene, each step growing out of the last: what
 * there is to notice comes from the place, what you're doing from the place and
 * what you noticed, and how it feels from what you're doing. All on this device.
 */
interface Setting { about: RegExp; notice: string[]; doing: string[] }

/** The most particular first: a kitchen is a kitchen before it is a home. */
const SETTINGS: Setting[] = [
  { about: /\b(?:beach|seaside|sea|ocean|coast|shore|island|bay|sand|boat|sailing|harbour)\b/, notice: ['Small waves, one after another', 'Sunlight sparkling on the water', 'The smell of salt in the air', 'A sailing boat, far out', 'Warm sand under my feet'],
    doing: ['On my own, feet in the water', 'Walking slowly beside someone I love', 'Lying back and listening to the sea', 'Sharing an ice cream with a friend'] },
  { about: /\b(?:mountains?|hills?|peak|valley|summit|hik\w+|trail|cliff)\b/, notice: ['The whole valley laid out below', 'Clean, cool air', 'Clouds drifting past at eye level', 'A bird gliding far beneath me', 'The path I’ve walked, small behind me'],
    doing: ['Sitting on a warm rock, taking it in', 'Sharing a flask of tea with a friend', 'Standing with my arms wide open', 'Strolling along the ridge, no hurry'] },
  { about: /\b(?:forest|woods?|woodland|trees?|jungle)\b/, notice: ['Light coming through the leaves', 'Birds calling to each other', 'The smell of earth and pine', 'Leaves moving, and nothing else', 'A small deer that hasn’t seen me'],
    doing: ['Wandering along a soft path', 'Leaning against an old tree', 'Walking quietly with someone I like', 'Lying on a blanket, looking up'] },
  { about: /\b(?:lake|river|stream|waterfall|pond)\b/, notice: ['The sky, upside down in the water', 'The sound of water over stones', 'A dragonfly, bright blue', 'Rings spreading where a fish jumped'],
    doing: ['Trailing my fingers in the water', 'Sitting on the bank with a friend', 'Drifting in a little boat', 'Skimming stones, just for fun'] },
  { about: /\b(?:garden|park|meadow|field|orchard|picnic|bench|flowers?)\b/, notice: ['Flowers in every colour', 'Bees going about their day', 'The smell of cut grass', 'Children laughing somewhere close', 'Sun through the leaves'],
    doing: ['Sitting in the sun with nothing to do', 'Sharing a picnic with people I love', 'Walking barefoot on the grass', 'Picking a few flowers to take home'] },
  { about: /\b(?:bath|bathroom|spa|pool|hot tub|swimming)\b/, notice: ['Steam curling in soft light', 'Water, exactly the right warmth', 'The smell of lavender', 'Thick towels, waiting for me'],
    doing: ['Lying back, up to my chin in warm water', 'Floating with my eyes closed', 'Listening to slow music, on my own', 'Wrapping up in something soft'] },
  { about: /\b(?:bed|bedroom|pillow|duvet)\b/, notice: ['Soft sheets, cool on my skin', 'Low golden light', 'The quiet of the whole house', 'A curtain moving in the breeze'],
    doing: ['Stretching slowly, nowhere to be', 'Reading a page or two', 'Curled up beside someone I love', 'Letting my whole body sink'] },
  { about: /\b(?:kitchen|cooking|baking)\b/, notice: ['Something wonderful in the oven', 'Sun on the worktop', 'A pan sizzling gently', 'Fresh herbs, just picked'],
    doing: ['Cooking with the radio on', 'Tasting as I go', 'Chatting with someone while we chop', 'Setting the table for people I love'] },
  { about: /\b(?:restaurant|caf[eé]|terrace|dinner|table|bar|bakery|coffee shop|feast)\b/, notice: ['The smell of fresh coffee and bread', 'Candlelight on the glasses', 'Happy voices all around', 'Something delicious arriving', 'A waiter who smiles like an old friend'],
    doing: ['Sharing plates with my favourite person', 'Sipping slowly, watching people go by', 'Laughing at a story with friends', 'Ordering exactly what I fancy'] },
  { about: /\b(?:shops?|market|salon|mirror|boutique|dress(?:ing)?)\b/, notice: ['Colours I want to touch', 'My reflection, looking happy', 'Good music playing', 'One thing that seems made for me'],
    doing: ['Trying things on with a good friend', 'Browsing with all the time in the world', 'Turning in front of the mirror, grinning', 'Choosing one lovely thing'] },
  { about: /\b(?:car|driv\w+|road|wheel|train|plane|airport)\b/, notice: ['The view sliding past the window', 'A favourite song coming on', 'The sky opening up ahead', 'The first glimpse of where I’m going'],
    doing: ['Singing along, on my own', 'Chatting with a friend beside me', 'Going somewhere lovely, just because', 'Watching the world roll by'] },
  { about: /\b(?:stage|concert|theatre|fairground|festival|party|dance|dancing|wedding|celebration|carnival)\b/, notice: ['Coloured lights everywhere', 'Music I can feel in my chest', 'Friendly faces, all turned my way', 'Everyone laughing at once'],
    doing: ['Dancing as if no one’s looking', 'Laughing with people I love', 'Clapping along with everyone', 'Standing in the middle of it, smiling'] },
  { about: /\b(?:desk|office|work|studio|workshop|team|meeting|classroom|letter)\b/, notice: ['Sunlight across my desk', 'An idea I can’t wait to start', 'A kind note from someone I helped', 'Good people, quietly busy'],
    doing: ['Making something, one easy step at a time', 'Swapping ideas with people I like', 'Working with a smile, losing track of time', 'Leaning back, pleased with it'] },
  { about: /\b(?:city|street|town|village|square|paris|london|rome|new york|temple|church|museum|library)\b/, notice: ['Old stone, warm in the sun', 'Someone playing music on a corner', 'A little doorway full of flowers', 'A stranger’s friendly smile'],
    doing: ['Wandering with no map', 'Exploring arm in arm with someone', 'Stopping to look whenever I like', 'Sitting on the steps, watching life go by'] },
  { about: /\b(?:friends?|family|children|grand\w+|husband|wife|partner|someone i love)\b/, notice: ['Their face when they laugh', 'A voice I’d know anywhere', 'How easy it is to be here', 'Everyone I love in one place'],
    doing: ['Talking about everything and nothing', 'Laughing until we can’t speak', 'Sitting close, not needing to talk', 'Playing something silly together'] },
  { about: /\b(?:home|house|room|armchair|chair|sofa|lamp|cottage|cabin|fireplace|balcony|window|flat)\b/, notice: ['A chair that looks made for me', 'The kettle beginning to sing', 'Light sliding across the floor', 'Fresh flowers in a jug', 'A deep, friendly quiet'],
    doing: ['Curled up with a cup of tea', 'Turning the pages of a good book', 'Pottering about, humming', 'Chatting on the sofa with someone I love'] },
];

/** The hour and the weather, wherever they are. */
const AIR: [RegExp, string][] = [
  [/\b(?:night|midnight|moonli\w+|stars?)\b/, 'Soft moonlight over everything'], [/\b(?:evening|dusk|sunset|twilight)\b/, 'The sky turning pink and gold'],
  [/\b(?:morning|early|dawn|sunrise)\b/, 'The first gold light of the day'], [/\b(?:rain\w*|storm\w*)\b/, 'Rain, soft and steady'], [/\b(?:snow\w*|winter|christmas)\b/, 'Snow falling without a sound'],
];

/** What someone would naturally do with the lovely thing they noticed. */
const DRAWN: [RegExp, string[]][] = [
  [/\b(?:waves?|tide|surf|sea|salt)\b/, ['Letting the waves run over my feet', 'Breathing in time with the waves']],
  [/\b(?:rain)\b/, ['Listening to the rain, warm and dry']], [/\b(?:snow)\b/, ['Watching the snow with a hot drink']],
  [/\b(?:water|river|stream|lake|waterfall)\b/, ['Listening to the water, perfectly still']],
  [/\b(?:birds?|birdsong|bird)\b/, ['Standing very still, listening to the birds']],
  [/\b(?:music|songs?|singing|piano|guitar|radio)\b/, ['Swaying along to the music', 'Humming the tune with someone I like']],
  [/\b(?:bread|coffee|food|delicious|oven|tomato\w*|cake|pan|herbs?|tea|plates?)\b/, ['Taking the first slow bite', 'Eating slowly, with someone who makes me laugh']],
  [/\b(?:stars?|moon\w*)\b/, ['Lying back, counting stars']], [/\b(?:sunset|sky|clouds?|pink)\b/, ['Watching the sky change, in no hurry']],
  [/\b(?:view|valley|mountains?|horizon|below)\b/, ['Gazing out, taking it all in', 'Pointing things out to a friend']],
  [/\b(?:sun|sunlight|sunshine|sunny|light|gold\w*)\b/, ['Turning my face to the warmth', 'Resting right in the light']],
  [/\b(?:flowers?|roses?|lavender|smell|scent)\b/, ['Breathing it in, slowly']], [/\b(?:leaves|trees?|breeze|wind)\b/, ['Feeling the air on my face']],
  [/\b(?:laugh\w*|faces?|smil\w+|voices?|eyes|someone|friendly)\b/, ['Laughing along with them', 'Catching their eye and smiling']],
  [/\b(?:candle\w*|fire|flames?|fireplace)\b/, ['Watching the flames, side by side with someone']], [/\b(?:books?|pages?)\b/, ['Reading, with nowhere else to be']],
  [/\b(?:dogs?|puppy|cats?|kitten|horse|deer)\b/, ['Sitting quietly with a warm, furry friend']], [/\b(?:colou?rs?|paint\w*|art)\b/, ['Letting my eyes wander over the colours']],
  [/\b(?:quiet|silence|still|peace\w*)\b/, ['Doing nothing at all, and enjoying it']], [/\b(?:idea|note|letter)\b/, ['Reading it twice, smiling']],
];

/** How it tends to feel, from what they're doing. */
const FELT: [RegExp, string[]][] = [
  [/\b(?:laugh\w*|dancing|playing|silly|singing|swaying|fun|clapping|grinning|joke)\b/, ['Giddy and young', 'Light as a feather', 'Bubbling over']],
  [/\b(?:someone|friends?|we|us|together|family|love|wife|husband|partner|children|kids|mum|mom|dad|sister|brother|dogs?|cats?|with (?:them|him|her|everyone)|arm in arm|people|share|sharing|side by side)\b/, ['Warm all the way through', 'Close and understood', 'Exactly where I belong']],
  [/\b(?:walk\w*|wander\w*|stroll\w*|explor\w+|standing|swimming|driving|going|skimming|run\w*)\b/, ['Free and wide awake', 'Easy in my own skin', 'Strong and unhurried']],
  [/\b(?:eat\w*|tast\w+|bite|sip\w*|cook\w*|ordering|tea|ice cream)\b/, ['Looked after', 'Quietly delighted', 'Spoiled, in the best way']],
  [/\b(?:making|working|painting|writing|choosing|picking|pleased)\b/, ['Lit up inside', 'Capable and happy', 'Pleased with myself']],
  [/\b(?:gaz\w+|watch\w*|looking|listen\w*|breath\w*|counting|taking it in)\b/, ['Calm, right down to my toes', 'Full of quiet wonder', 'Spacious inside']],
  [/\b(?:ly(?:ing)|sitting|sink\w*|float\w*|drift\w*|rest\w*|curled|lean\w+|stretch\w*|bath|reading|nothing|warm water|sit)\b/, ['Soft and heavy, in a good way', 'Completely at ease', 'Safe and unhurried']],
];

const EASY: string[][] = [
  [], ['The light, just how I like it', 'A sound I could listen to all day', 'One small detail that makes me smile', 'How good the air feels'],
  ['On my own, taking my time', 'With someone I love, side by side', 'Looking around, enjoying every bit', 'Doing nothing at all, and enjoying it'],
  ['Calm and happy', 'Light and free', 'Like I belong here', 'Glad to be here'],
];

const plain = (t: string) => t.toLowerCase().replace(/[’‘]/g, "'").normalize('NFC');
const from = (pairs: [RegExp, string | string[]][], text: string) => pairs.filter(([about]) => about.test(plain(text))).map(([, v]) => ([] as string[]).concat(v));
/** One from each list in turn, so two kinds of place are both heard. */
const weave = (lists: string[][]): string[] => Array.from({ length: Math.max(0, ...lists.map((l) => l.length)) }, (_, i) => lists.flatMap((l) => l.slice(i, i + 1))).flat();
const settingsOf = (text: string) => SETTINGS.filter((s) => s.about.test(plain(text))).slice(0, 2);

/** Every idea that fits step `at` of this scene, the closest first. */
export function ideasFor(scene: string[], at: number): string[] {
  const [place, seen, doing] = scene.map((s) => s.trim());
  const card = SCENE_SPARKS.find((s) => s.value === place)?.scene;
  // A card's own next line, while they are still following that card.
  const kept = card && card.slice(0, at).every((line, i) => line === scene[i].trim()) ? [card[at]] : [];
  const here = settingsOf(place).length ? settingsOf(place) : settingsOf(seen);
  const fits = at === 1 ? [weave([from(AIR, place).flat(), weave(here.map((s) => s.notice))])]
    : at === 2 ? [weave([weave(from(DRAWN, seen)), weave(here.map((s) => s.doing))])]
      : [weave(from(FELT, doing))];
  const used = scene.slice(0, at).map(plain);
  const all = [...new Set([...kept, ...fits.flat()])].filter((l) => !used.includes(plain(l)));
  return all.length >= 3 ? all : [...new Set([...all, ...EASY[at]])];
}

const ASKS = ['', 'the loveliest thing they can see, hear or smell there', 'who they are with, or that they are happily alone, and what they are doing with what they noticed', 'how it feels to be there doing that, in two to five words'];

/** Three ideas written by the AI for this exact scene, or null. Only for scenes with their own words in them. */
export async function writeIdeas(scene: string[], at: number, round: number, skip: string[]): Promise<string[] | null> {
  const labels = ['The place', 'What they noticed', 'What they are doing'];
  const lines = await askLines(JSON.stringify(['scene', scene.slice(0, at), round]), [
    'Someone is picturing a pleasant scene, purely to enjoy it. Offer three different ideas for its next line, each following naturally from every line so far.',
    ...scene.slice(0, at).map((l, i) => `${labels[i]}: "${l.trim().slice(0, 160)}"`),
    `The next line is ${ASKS[at]}.`,
    'Rules: under 10 words each, plain and sensory, present tense, in the first person if a person is needed. It must belong in that place and at that time of day. Nothing to fix, no problems, no advice, no brand or person names.',
    skip.length > 0 && `Do not repeat: ${skip.slice(-9).map((s) => `"${s}"`).join('; ')}`,
    'Reply with exactly three lines and nothing else, each starting with "THOUGHT:".',
  ]);
  const good = lines?.filter((l) => !isFixing(l)).map((l) => l.replace(/\.$/, '')) ?? [];
  return good.length ? good : null;
}
