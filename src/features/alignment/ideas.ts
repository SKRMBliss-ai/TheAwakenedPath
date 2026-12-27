import { EXAMPLES, type Example } from './examples';
import { AREAS, type Area } from './store';

/** A close-up of the painted room: left, top and width in the drawing. */
export type Crop = readonly [x: number, y: number, w: number];
/** The four lines of a Virtual Reality scene: the place, what's lovely, what you're doing, how it feels. */
export type Scene = readonly [string, string, string, string];
export interface Spark { key: string; corner: number; crop: Crop; lead: string; text: string; value: string; example?: Example; scene?: Scene }

/** One picture and one scene for each want in EXAMPLES, in the same order. */
const PICTURES: Record<Area, readonly (readonly [Crop, Scene])[]> = {
  'My Body': [
    [[70, 140, 290], ['In front of a sunny mirror', 'My favourite shirt, sitting just right', 'Getting dressed with music on', 'At home in myself']],
    [[110, 170, 210], ['Stepping out of the salon', 'A light breeze through my hair', 'Catching my reflection and grinning', 'Fresh and a bit dashing']],
    [[20, 130, 420], ['A bright little clothes shop', 'Colours I want to touch', 'Trying things on with a good friend', 'Playful, like dressing up']],
    [[60, 580, 370], ['At the top of a green hill', 'The whole valley below me', 'Standing tall after an easy climb', 'Strong and wide awake']],
    [[0, 280, 330], ['My own bed, early morning', 'Gold light on the wall', 'Stretching slowly, nowhere to rush to', 'Rested right through']],
    [[930, 440, 290], ['A table in a sunny garden', 'Ripe tomatoes and warm bread', 'Eating slowly and chatting', 'Light and well fed']],
    [[50, 720, 380], ['A quiet beach at low tide', 'My footprints in a long easy line', 'Walking with loose shoulders', 'Free, like water']],
  ],
  'My Home': [
    [[380, 420, 340], ['My living room, just finished', 'A chair that looks made for me', 'Sinking into it with a cup of tea', 'Proud and cosy']],
    [[1270, 240, 190], ['My home, everything in its place', 'Clear surfaces and one fresh flower', 'Humming while I make lunch', 'Calm and spacious']],
    [[1240, 440, 340], ['My kitchen on a Sunday', 'A shelf that glides out with every pan in reach', 'Cooking something that smells wonderful', 'Easy and capable']],
    [[690, 150, 220], ['A bathroom like a small spa', 'Tiles the colour of the sea', 'Taking a long warm bath', 'Pampered']],
    [[640, 160, 320], ['A room full of morning sun', 'Light sliding across the floor', 'Sitting right in the warm patch', 'Bright inside too']],
    [[400, 230, 340], ['A deep armchair by a lamp', 'Rain on the window, a good book', 'Turning pages with the cat beside me', 'Tucked in and content']],
    [[380, 660, 340], ['My bedroom at dusk', 'Soft sheets and low light', 'Letting the day slide off', 'Safe and sleepy']],
  ],
  'My Relationships': [
    [[910, 420, 330], ['A bench in the park with someone I love', 'Their face when they laugh', 'Talking about everything and nothing', 'Warm all the way through']],
    [[900, 150, 350], ['A fairground at night', 'Coloured lights and silly music', 'Laughing so hard we have to stop walking', 'Giddy and young']],
    [[930, 440, 280], ['A corner table in a small restaurant', 'Candlelight and something delicious arriving', 'Sharing plates with my favourite person', 'Spoiled and close']],
    [[960, 380, 230], ['A blanket under a big tree', 'Leaves moving, no phones anywhere', 'Doing nothing together, very well', 'Free and unhurried']],
    [[980, 500, 190], ['The kitchen table, late evening', 'Two cups and a kind face', 'Talking easily, being heard', 'Close and understood']],
    [[890, 140, 380], ['A long table full of new friends', 'Someone telling a brilliant story', 'Swapping ideas and passing dishes', 'Curious and welcome']],
    [[1010, 290, 140], ['My street on a friendly morning', 'A neighbour’s face lighting up', 'Holding a door, sharing a joke', 'Generous and light']],
  ],
  'My Work': [
    [[1230, 200, 380], ['At the wheel of a car I love', 'An open road by the sea', 'Driving somewhere lovely, just because', 'Free and well off']],
    [[1390, 300, 200], ['My desk, first thing in the morning', 'An idea I can’t wait to start', 'Working with a smile, losing track of the clock', 'Lit up']],
    [[1330, 680, 270], ['A sunny room with my team', 'People building on each other’s ideas', 'Laughing over coffee', 'Glad to be there']],
    [[1240, 380, 340], ['A stage with friendly faces', 'Someone nodding because it helped them', 'Sharing something I care about', 'Sure of why I’m here']],
    [[1280, 430, 190], ['A studio full of light', 'Colour going exactly where I want it', 'Making something, one easy stroke at a time', 'Flowing']],
    [[660, 330, 280], ['A café terrace on a weekday', 'An empty afternoon in my diary', 'Watching the world go by', 'Unhurried']],
    [[1290, 370, 130], ['Opening a letter at my desk', 'The words “thank you, this helped”', 'Reading it twice', 'Useful and happy']],
  ],
};

const byArea = AREAS.map((area, corner) => EXAMPLES[area].map((example, i): Spark => {
  const [crop, scene] = PICTURES[area][i];
  return { key: example.want, corner, crop, lead: 'I’d love', text: example.want, value: example.want, example, scene };
}));
/** Takes one from each corner in turn, so the ideas keep changing subject. */
const mixed = byArea[0].flatMap((_, i) => byArea.map((list) => list[i]));

export const sparksFor = (corner: number): Spark[] => byArea[corner];
export const WANT_SPARKS = mixed;
export const SCENE_SPARKS = mixed.map((s): Spark => ({ ...s, lead: 'Picture yourself here', text: s.scene![0], value: s.scene![0] }));

/** Rampage is about what is already here, so these are things to look for, not things to want. */
export const NOTICE_SPARKS: Spark[] = ([
  [1, [640, 160, 320], 'the way the light falls in here'], [0, [70, 730, 330], 'my hands, and all they do in a day'],
  [2, [980, 500, 190], 'a cup or bowl that feels nice to hold'], [3, [1280, 430, 190], 'a tool that always does its job'],
  [1, [380, 420, 340], 'the most comfortable seat near me'], [0, [0, 280, 330], 'something green and growing'],
  [2, [1010, 290, 140], 'something someone gave me'], [3, [1390, 300, 200], 'a colour I love'],
  [1, [380, 660, 340], 'something soft'], [0, [110, 170, 210], 'something I’m wearing that I like'],
  [2, [900, 150, 350], 'a photo or a message from someone kind'], [3, [1270, 240, 190], 'something that makes life easier'],
] as const).map(([corner, crop, text]) => ({ key: text, corner, crop, lead: 'Can you see', text: `${text}?`, value: text }));

/** Small signs that something could happen, for the back of a Want and Believe page. */
export const BELIEVE_SPARKS = [
  'I’ve had good things arrive before', 'other people have this, so it’s possible', 'I’m already closer than I was',
  'I’ve surprised myself more than once', 'there are people who’d love to help', 'I can already picture it clearly',
];

/** Said under a card to make the idea feel real. None of them asks how or when. */
export const WONDER = {
  want: ['What’s the first thing you’d notice?', 'Who would you tell first?', 'What would an ordinary Tuesday be like?', 'Which part makes you smile?'],
  scene: ['What’s the light like?', 'What can you hear?', 'What does the air smell of?', 'Who’s there with you?'],
  notice: ['What do you like about it?', 'What does it do for you?', 'When did you last really look at it?'],
};
