import type { Area } from './store';

/**
 * Wants to borrow in the Creative Workshop, each with its reasons. Every line
 * says what or why, never how or when. The first four in each area follow the
 * topics used in the books, in our own words; the last three are Mind Gym's.
 */
export interface Example { want: string; because: string[] }

export const EXAMPLES: Record<Area, Example[]> = {
  'My Body': [
    { want: 'to be at the weight where I feel my best', because: [
      'I feel most like myself there', 'some of my favourite clothes are waiting for me',
      'choosing a few new things to wear will be a treat'] },
    { want: 'a really great haircut', because: [
      'I enjoy looking good', 'a good cut almost looks after itself', 'I’ll be ready in half the time in the mornings'] },
    { want: 'to find some wonderful new clothes', because: [
      'something new to wear always lifts my mood', 'I like how it feels to look good',
      'it’s lovely when people light up at me', 'a fresh outfit gives me a fresh view of the day'] },
    { want: 'to feel strong and fit', because: [
      'having stamina is a wonderful feeling', 'I want energy for everything I love doing', 'feeling good is its own reward'] },
    { want: 'to wake up feeling deeply rested and clear-headed', because: [
      'mornings feel effortless when my energy is high', 'I love starting my day calm and unhurried',
      'mental clarity makes everything I do more enjoyable'] },
    { want: 'to enjoy nourishing food that makes my body feel light', because: [
      'I love feeling vibrant after a meal', 'taking care of my body feels like an act of self-respect',
      'steady energy keeps me upbeat all afternoon'] },
    { want: 'my posture and movement to feel fluid and relaxed', because: [
      'moving without tension feels freeing', 'I love carrying myself with quiet confidence',
      'physical ease helps my mind stay peaceful too'] },
  ],
  'My Home': [
    { want: 'to find some really great furniture', because: [
      'changing a room around is such fun', 'I love having people over, and I want them to feel welcome',
      'everything will have a place to go', 'the right pieces make a house feel finished'] },
    { want: 'to be more organised', because: [
      'I feel lighter in a tidy room', 'I think better with clear space around me',
      'we’re all kinder to each other in a calm house', 'I get so much more done'] },
    { want: 'sliding shelves for my pots and pans', because: [
      'everything will be easy to reach', 'I’ll be in the mood to cook more',
      'tidying up afterwards will take no time', 'the whole kitchen will feel nicer to be in'] },
    { want: 'beautiful tiles in my bathroom', because: [
      'the colour will bring the room to life', 'it’s good for the value of my home',
      'they’re so simple to keep clean', 'I’ll smile every time I walk in'] },
    { want: 'warm, natural light filling my living space', because: [
      'bright rooms instantly lift my mood', 'sunlight makes my home feel alive and welcoming',
      'I feel more inspired when my space feels open'] },
    { want: 'a dedicated, cozy corner for reading and reflection', because: [
      'having a peaceful spot helps me unwind effortlessly', 'I love having a place that feels purely mine',
      'quiet moments at home recharge my creativity'] },
    { want: 'my bedroom to feel like a calm sanctuary', because: [
      'stepping into a serene room melts away the day', 'soft, tidy surroundings help me fall asleep easily',
      'I love waking up in a space I genuinely adore'] },
  ],
  'My Relationships': [
    { want: 'more time together', because: [
      'I like who I am around them', 'theirs is the company I’d choose first',
      'we never run out of things to talk about', 'I love them so much'] },
    { want: 'us to have more fun together', because: [
      'fun is what drew us to each other', 'laughing is one of my favourite things',
      'I enjoy finding new things for us to try', 'it feels so good to play'] },
    { want: 'to eat out together more often', because: [
      'it takes me back to our first dates', 'someone else cooking feels like a luxury',
      'I love a nice table with nothing to do but look at them', 'there’s so much delicious food to try'] },
    { want: 'us to relax more and play more', because: [
      'we’re both playful underneath', 'there’s such freedom in doing nothing together',
      'our best ideas turn up on slow afternoons', 'it brings us closer'] },
    { want: 'our conversations to feel open, warm, and easy', because: [
      'feeling truly heard brings us closer', 'I love sharing ideas without any tension or hurry',
      'easy communication makes everyday life smoother'] },
    { want: 'to attract friends who are uplifting and curious', because: [
      'being around positive energy brings out my best self', 'I love conversations that spark new ideas and laughter',
      'mutual encouragement makes growth feel like a game'] },
    { want: 'to feel patient and generous in my daily interactions', because: [
      'kindness feels good to both give and receive', 'staying lighthearted keeps small misunderstandings from sticking',
      'I enjoy leaving people feeling better than when we met'] },
  ],
  'My Work': [
    { want: 'to make more money', because: [
      'a new car would be a joy to drive', 'I’m proud of what I’m building',
      'the world is full of places and things I’d love to enjoy', 'clearing a few bills will feel wonderful'] },
    { want: 'to feel excited about what I’m doing', because: [
      'work fills so much of my life, and I want to be happy there', 'being truly interested feels good',
      'the hours fly by when I’m energised', 'feeling good is reason enough'] },
    { want: 'to enjoy the people I work with', because: [
      'I spend so much of my life with them', 'we have a lot to offer each other',
      'any conversation could turn into something great', 'I like lifting people up'] },
    { want: 'to feel a stronger sense of purpose', because: [
      'I’d love to make a difference', 'running with a good idea is a thrill',
      'I love looking forward to my work', 'few things beat the spark of a brand new idea'] },
    { want: 'to experience effortless creative flow in my projects', because: [
      'losing track of time in good work is deeply satisfying', 'my best ideas show up when I feel relaxed and inspired',
      'creating something meaningful feels energizing'] },
    { want: 'my schedule to have plenty of breathing room', because: [
      'unhurried days let me focus on what actually matters', 'I do higher-quality work when I am not rushing',
      'freedom with my time makes work feel like a choice, not a chore'] },
    { want: 'to work on projects that genuinely help people', because: [
      'seeing others benefit from my work is deeply rewarding', 'meaningful contribution makes my daily effort feel worthwhile',
      'I love knowing my skills are making a positive difference'] },
  ],
};

/** Things worth noticing on an ordinary day. */
export const NOTICE_HINTS = ['Someone with a joyful way about them', 'A car I’d love to drive', 'A job that looks like fun'];

/** The day seen from inside the workshop: read slowly, in the first person, before writing anything down. */
export const WALK = [
  'I’m in my Creative Workshop now. For a few minutes, I get to play with who I’d like to be.',
  'I see myself light on my feet, with energy to spare. Nothing in me is pushing or bracing.',
  'My body feels well and looked after. I woke up rested, and it shows.',
  'I’m dressed in something I love. I arrive in good time, fresh and unhurried.',
  'I move easily from one conversation to the next, and people are glad I came.',
  'I choose things because I’d love them. There is plenty, and money is a friend.',
  'The people around me are growing too. We enjoy each other, and nobody is keeping score.',
  'Life is going well for me, and I like how that feels. I’ll take that feeling to the page.',
];
