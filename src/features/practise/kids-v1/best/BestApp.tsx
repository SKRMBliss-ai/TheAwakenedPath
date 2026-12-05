import { lazy, Suspense, useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useKidStore } from '../../../kids/store';
import { BEHAVIOURS } from '../../../kids/data';
import { CHROME, Cta, FONT, QuietProvider, GrownUpExit } from '../ui/chrome';
import { useIdleChrome } from '../ui/idleChrome';
import { RoomScene } from '../ui/scene';
import { GrownUp } from '../GrownUp';
import type { DeepDiveAnswers } from './DeepDive';
import { VIRTUE_ROOMS, PAUSE_ROOM, artRoomFor, type VirtueRoom } from './rooms';
import { useKidAccountSync } from '../kit/kidAccount';
import { loadLiveContent } from '../kit/liveContentApi';
import { HomeScreen } from './HomeScreen';
import { RewardLayer } from './buddies/RewardLayer';
import { ChildBadge } from './ChildBadge';
import { seasonJustEnded, type Keepsake } from '../kit/seasons';
import { reportingDay } from '../kit/reportingDay';
import { saveCase } from '../kit/cases';
import { buildSavedReflection } from './reflectionUtils';
import { COMPANY } from '../kit/feelingCompanions';
import * as sound from '../kit/sound';
import { NightLoader } from './NightLoader';
import { KidsOops } from './KidsOops';
import { ErrorBoundary } from '../../../../components/ui/ErrorBoundary';

/* Every screen but home arrives when it is first opened. GrownUp stays in the
   main bundle: the safety page must never wait on the network. */
const DeepDive = lazy(() => import('./DeepDive').then((m) => ({ default: m.DeepDive })));
const StoryLabRoom = lazy(() => import('./StoryLabRoom').then((m) => ({ default: m.StoryLabRoom })));
const TruthLabRoom = lazy(() => import('./TruthLabRoom').then((m) => ({ default: m.TruthLabRoom })));
const ReflectionRoom = lazy(() => import('./ReflectionRoom').then((m) => ({ default: m.ReflectionRoom })));
const DiaryRoom = lazy(() => import('./DiaryRoom').then((m) => ({ default: m.DiaryRoom })));
const VirtueRoomView = lazy(() => import('./VirtueRoomView').then((m) => ({ default: m.VirtueRoomView })));
const Garden = lazy(() => import('./Garden').then((m) => ({ default: m.Garden })));
const MyCorner = lazy(() => import('./MyCorner').then((m) => ({ default: m.MyCorner })));
const AdventureMap = lazy(() => import('./AdventureMap').then((m) => ({ default: m.AdventureMap })));
const HelpChirpy = lazy(() => import('./HelpChirpy').then((m) => ({ default: m.HelpChirpy })));
const OneMinute = lazy(() => import('./OneMinute').then((m) => ({ default: m.OneMinute })));
const LeaveANote = lazy(() => import('./LeaveANote').then((m) => ({ default: m.LeaveANote })));
const FirstNight = lazy(() => import('./FirstNight').then((m) => ({ default: m.FirstNight })));
const SeasonEnd = lazy(() => import('./SeasonEnd').then((m) => ({ default: m.SeasonEnd })));
const BuddiesRoom = lazy(() => import('./buddies/BuddiesRoom').then((m) => ({ default: m.BuddiesRoom })));
const PracticeRoom = lazy(() => import('./PracticeRoom'));
const RewardsScreen = lazy(() => import('../../../kids/screens').then((m) => ({ default: m.RewardsScreen })));
const Friends = lazy(() => import('../../../kids/screens').then((m) => ({ default: m.Friends })));

/**
 * MIND GYM — the one app.
 *
 * This replaces both halves of what was here before. My Best Every Day had
 * the engine that works and looked like a checklist; Kids Gym v1 had the
 * world that works and asked too much of a child before they cared. This is
 * the first with the second painted onto it.
 *
 * WHAT A CHILD ACTUALLY DOES, in order:
 *
 *   1. Opens it. Sees seven rooms, each glowing with the points they've
 *      already earned there. No question is asked yet.
 *   2. Goes into a room. Ticks whether they managed that virtue today —
 *      which is the entire product, and takes one tap.
 *   3. Maybe plays a game in there, or reads the one small thing.
 *   4. If something is still bothering them, ONE situation goes through the
 *      five steps with Chirpy. Once a day. Offered, never demanded.
 *
 * Step 2 is the product. Steps 3 and 4 are why they come back. The old v1
 * made step 4 the front door, which is why it felt like hard work.
 *
 * NOTHING RESETS. The store is My Best Every Day's existing one, unchanged,
 * so every point, tick, streak and badge already earned still counts.
 */

type View =
  | { at: 'map' }
  /** `step` is the position in the run when the child is on the journey. */
  | { at: 'room'; room: VirtueRoom; step: number | null }
  | { at: 'practice'; room: VirtueRoom }
  | { at: 'pause' }
  | { at: 'deep' }
  | { at: 'helpchirpy' }
  /** The room the painting's Different Story dome has always pointed at. */
  | { at: 'story' }
  /** `today` opens straight onto today's page, for a child who came to fill it in. */
  | { at: 'reflection'; today?: boolean }
  | { at: 'friends' }
  | { at: 'rewards' }
  | { at: 'grownup' }
  | { at: 'observatory' }
  /** The parent's note composer. Nothing to do with 'grownup', which is the
   *  safety screen — see LeaveANote's note on why they must not be conflated. */
  | { at: 'leavenote' }
  /** The short way in, for an evening with nothing in the tank. */
  | { at: 'oneminute' }
  /* The three places off the home-page floor — see kids/delight. */
  | { at: 'garden' }
  | { at: 'corner'; fresh?: boolean }
  | { at: 'adventure' }
  | { at: 'buddies' };

/**
 * WALKING THROUGH, NOT FADING THROUGH.
 *
 * Every screen change used to be the same soft fade, which is what an app does
 * when one page swaps for another. This app claims to be a building, and the
 * whole of its navigation is door handles — so a room should arrive the way a
 * room does when you walk into it: through a doorway that opens.
 *
 * The doorway is an inset() clip-path with its top corners rounded, growing
 * from a small arch at the foot of the screen until it is the screen. Same
 * arch as the fittings in DoorHandle, so one motif carries the app.
 *
 * Both keyframes are written with identical structure — four insets, four
 * radii, all in percent — because framer-motion interpolates a clip-path
 * string by walking the numbers in it. Drop the `round` from one side, or
 * mix px and %, and the animation silently becomes a hard cut.
 *
 * `plain` is the reduced-motion and quiet-state path: the old fade, unchanged.
 */
const ARCH_SHUT = 'inset(84% 43% 0% 43% round 44% 44% 0% 0%)';
const ARCH_OPEN = 'inset(0% 0% 0% 0% round 0% 0% 0% 0%)';

function archWipe(plain: boolean) {
  if (plain) {
    return {
      initial: { opacity: 0, y: 10 },
      animate: { opacity: 1, y: 0 },
      exit: { opacity: 0, y: -8 },
      transition: { duration: 0.28 },
    };
  }
  return {
    initial: { clipPath: ARCH_SHUT, opacity: 0.4 },
    animate: { clipPath: ARCH_OPEN, opacity: 1 },
    exit: { opacity: 0 },
    transition: {
      clipPath: { duration: 0.52, ease: [0.4, 0, 0.2, 1] as const },
      opacity: { duration: 0.22 },
    },
  };
}

export default function BestApp({ onExitGym }: { onExitGym: () => void }) {
  /* The outer net, for a crash in the app itself or on the home page. */
  return (
    <ErrorBoundary featureName="MindGymKids" fallback={<KidsOops />}>
      <MindGymKids onExitGym={onExitGym} />
    </ErrorBoundary>
  );
}

function MindGymKids({ onExitGym }: { onExitGym: () => void }) {
  useKidAccountSync();
  /* The two most used doors are fetched once home has settled, so they open without a wait.
     A failed fetch is left for the door itself to report. */
  useEffect(() => {
    const t = window.setTimeout(() => {
      import('./DeepDive').catch(() => {});
      import('./DiaryRoom').catch(() => {});
    }, 4000);
    return () => window.clearTimeout(t);
  }, []);
  /* Stories, feelings, games and words added on the admin pages, shared by every child. */
  useEffect(() => { void loadLiveContent(); }, []);
  const onboarded = useKidStore((s) => s.onboarded);
  const name = useKidStore((s) => s.name);
  const completions = useKidStore((s) => s.completions);

  /** Same arithmetic as the Observatory's jar — one per virtue per day it was
   *  ticked. The one-minute door shows it back as a plain fact. */
  const lifetimeFireflies = BEHAVIOURS.reduce(
    (n, b) => n + Object.values(completions).filter((day) => day[b.id]).length,
    0,
  );
  const [view, setView] = useState<View>({ at: 'map' });
  const [storyAnswers, setStoryAnswers] = useState<DeepDiveAnswers>({});
  const [quiet, setQuiet] = useState(false);
  /*
    THE FURNITURE STEPS BACK ON EVERY SCREEN, not just in the Story Lab.
    Mounted here, once, so a room does not have to remember to ask for it —
    and never in quiet mode, where nothing should change on its own.
  */
  useIdleChrome(!quiet);
  const reduced = useReducedMotion();

  /**
   * WHICH DAY THIS WHOLE SESSION IS ABOUT — decided once, on arrival, and
   * then held.
   *
   * It cannot be recomputed per render, because the rule that picks it
   * ("yesterday, if yesterday is still empty") is invalidated by the very
   * first tick the child makes: they answer the Kindness Garden for
   * yesterday, yesterday is no longer empty, the next render says "today",
   * and the room they are still standing in flips to a day with nothing in
   * it — so their tick reads as having done nothing at all. Deciding it at
   * the door and passing it down is what stops the app changing the subject
   * mid-sentence.
   */
  const [reporting] = useState(() => reportingDay(useKidStore.getState().completions));

  /**
   * Whether three months just closed. Read once on arrival — the check writes
   * the season's start date on a first ever run, and it must not re-fire
   * while the child is looking at the curtain.
   */
  const [seasonOver, setSeasonOver] = useState<Keepsake | null>(null);
  useEffect(() => {
    setSeasonOver(seasonJustEnded(useKidStore.getState().completions));
  }, []);

  // The diary is never forced: the child lands on the home page and opens the
  // diary only if they choose to (via the diary nudge / door).

  // The two reasons a screen change stays a plain fade: the child asked their
  // device for less motion, or the app has quietened itself because they're
  // upset (§7). A doorway sweeping open is a flourish, and a flourish is the
  // first thing to go in both cases.
  const plainMotion = quiet || !!reduced;

  // The gym's own opening, not the shared one — see FirstNight. The old
  // Onboarding is still what MyBestEveryDay uses and is untouched.
  if (!onboarded) return <Suspense fallback={<NightLoader />}><FirstNight /></Suspense>;

  /*
    THE CURTAIN COMES DOWN OVER EVERYTHING. A season ending is not a card on
    the hub competing with a note and a visitor — it is the screen, once,
    and the child gets to it whatever they were about to do. It is also the
    only thing here allowed to pre-empt the hub, which is why it sits above
    the view switch rather than inside it.
  */
  if (seasonOver) {
    return (
      <QuietProvider quiet={quiet}>
        <Suspense fallback={<NightLoader />}>
          <SeasonEnd keepsake={seasonOver} onDone={() => setSeasonOver(null)} />
        </Suspense>
      </QuietProvider>
    );
  }

  const back = () => setView({ at: 'map' });

  /**
   * The journey: room by room, in order, ending at the Observatory. Answering
   * one room carries the child to the next, so the day's round is a walk
   * through a building rather than seven separate trips out to a menu.
   */
  const nextRoom = (step: number) => {
    const next = step + 1;
    if (next >= VIRTUE_ROOMS.length) {
      sound.play('resolve');
      setView({ at: 'reflection' });
      return;
    }
    sound.play('roomCard');
    setView({ at: 'room', room: VIRTUE_ROOMS[next], step: next });
  };

  return (
    <QuietProvider quiet={quiet}>
      <div className="min-h-[100svh] w-full" style={{ background: 'linear-gradient(170deg,#1B1030 0%,#0A0616 100%)' }}>
        <AnimatePresence mode="wait">
          <motion.div
            key={view.at + (view.at === 'room' ? view.room.id : '')}
            {...archWipe(plainMotion)}
          >
            {/* A broken room only takes down itself: Back home still works. */}
            <ErrorBoundary featureName={`MindGymKids:${view.at}`} fallback={<KidsOops onHome={view.at === 'map' ? undefined : back} />}>
            <Suspense fallback={<NightLoader />}>
            {view.at === 'map' && (
              <HomeScreen
                name={name}
                onReflection={() => setView({ at: 'reflection', today: true })}
                onKeepsakes={() => setView({ at: 'corner', fresh: true })}
                onOpenRoom={(r) => setView({ at: 'room', room: r, step: null })}
                onPractice={(room) => setView({ at: 'practice', room })}
                onDeepDive={() => setView({ at: 'deep' })}
                onExitGym={onExitGym}
                onGrownUp={() => setView({ at: 'grownup' })}
                onBuddies={() => setView({ at: 'buddies' })}
                onPause={() => setView({ at: 'pause' })}
                onRewards={() => setView({ at: 'rewards' })}
                onStory={() => setView({ at: 'story' })}
                onHelpChirpy={() => setView({ at: 'helpchirpy' })}
                onOneMinute={() => setView({ at: 'oneminute' })}
              />
            )}
            {view.at === 'buddies' && <BuddiesRoom onExit={back} />}

            {view.at === 'garden' && <Garden onExit={back} onGrownUp={() => setView({ at: 'grownup' })} />}
            {view.at === 'corner' && <MyCorner fresh={view.fresh} onExit={back} onGrownUp={() => setView({ at: 'grownup' })} onGarden={() => setView({ at: 'garden' })} onAdventure={() => setView({ at: 'adventure' })} />}
            {view.at === 'adventure' && <AdventureMap onExit={back} onGrownUp={() => setView({ at: 'grownup' })} onCorner={() => setView({ at: 'corner' })} />}

            {view.at === 'practice' && <PracticeRoom key={view.room.id}
              room={view.room} onExit={back}
              onGrownUp={() => setView({ at: 'grownup' })} onCorner={() => setView({ at: 'corner' })} />}

            {/*
              THE TRUTH LAB IS ITS OWN ROOM, and the branch is here rather
              than at each entrance so there is only ever one of it. The dome
              on the shelf, the row in the room sheet and the fourth stop on
              the journey all arrive at the same place — a room that changed
              shape depending on which door you came through would be the
              single most confusing thing in the building.
            */}
            {view.at === 'room' && view.room.id === 'truth' && (
              <TruthLabRoom
                reporting={reporting}
                journey={view.step !== null ? { index: view.step, total: VIRTUE_ROOMS.length } : undefined}
                onExit={back}
                onGrownUp={() => setView({ at: 'grownup' })}
                onNext={view.step !== null ? () => nextRoom(view.step as number) : undefined}
              />
            )}

            {view.at === 'room' && view.room.id !== 'truth' && (
              <VirtueRoomView
                room={view.room}
                reporting={reporting}
                journey={view.step !== null ? { index: view.step, total: VIRTUE_ROOMS.length } : undefined}
                onExit={back}
                onGrownUp={() => setView({ at: 'grownup' })}
                onDeepDive={() => setView({ at: 'deep' })}
                onNext={view.step !== null ? () => nextRoom(view.step as number) : undefined}
              />
            )}

            {view.at === 'deep' && (
              <DeepDive
                onQuiet={setQuiet}
                onGrownUp={() => setView({ at: 'grownup' })}
                onFinish={(answers) => { setView(saveCase(answers) ? { at: 'corner', fresh: true } : { at: 'map' }); }}
                onKeepsakes={() => setView({ at: 'corner', fresh: true })}
              />
            )}

            {view.at === 'helpchirpy' && (
              <HelpChirpy onExit={back} onGrownUp={() => setView({ at: 'grownup' })} />
            )}

            {view.at === 'pause' && <PauseRoom onExit={back} onGrownUp={() => setView({ at: 'grownup' })} />}
            {view.at === 'story' && (
              <StoryLabRoom
                carried={storyAnswers}
                onExit={back}
                onGrownUp={() => setView({ at: 'grownup' })}
                onKeepsakes={() => setView({ at: 'corner', fresh: true })}
                onSave={(answers) => {
                  setStoryAnswers(answers);
                  const ok = saveCase(answers);
                  if (ok) {
                    useKidStore.getState().addSavedReflection(buildSavedReflection(answers));
                    useKidStore.getState().rewardJourney(answers.sessionId);
                  }
                  useKidStore.getState().noteActivity({ kind: 'story', detail: answers.feeling });
                  return ok;
                }}
              />
            )}
            {/*
              MY INNER DIARY is the month itself — the dot grid, the four
              things to look back on, the chips and putting the month away, as
              approved_reference_diary.png draws it. The Observatory it grew
              out of is still here behind "My pictures & saved cases": it
              holds the drawings, the saved cases and the grown-up's note, and
              none of that is on the diary's own page.
            */}
            {view.at === 'reflection' && (
              <DiaryRoom openToday={view.today} onExit={back} onOlder={() => setView({ at: 'observatory' })} />
            )}
            {view.at === 'observatory' && (
              <ReflectionRoom
                onExit={() => setView({ at: 'reflection' })}
                onGrownUp={() => setView({ at: 'grownup' })}
                onLeaveNote={() => setView({ at: 'leavenote' })}
              />
            )}
            {/* Back to the Observatory, not the hub — it is the only way in
                here, and a grown-up who came to read what was shown to them
                should land where they were rather than at the front door. */}
            {view.at === 'leavenote' && <LeaveANote onBack={() => setView({ at: 'reflection' })} />}
            {view.at === 'oneminute' && (
              <OneMinute lifetimeFireflies={lifetimeFireflies} onExit={back} />
            )}
            {view.at === 'friends' && <Panel onClose={back}><Friends /></Panel>}
            {view.at === 'rewards' && <Panel onClose={back}><RewardsScreen /></Panel>}
            {view.at === 'grownup' && <GrownUp onBack={back} />}
            </Suspense>
            </ErrorBoundary>
          </motion.div>
        </AnimatePresence>
        {/* Stars landing, wherever they are earned: see buddies/RewardLayer.
            Not over the grown-up's page, which is not part of the game. */}
        {view.at !== 'grownup' && <RewardLayer quiet={quiet} />}

        {/*
          NO BOTTOM BAR. It used to run across every hub and every room with
          Friends, Rewards, Look Back and Pause on it, and three of those four
          were a second way into somewhere the painting already goes: Pause is
          a lit dome on the middle shelf, Look Back is the knob on the journey
          door, and the rooms are the whole left-hand wall. A strip of emoji
          re-listing the picture behind it was the last piece of the old menu
          hub still standing, and it sat across the bottom of the art.

          What genuinely had nowhere else to live is what a child has earned,
          so that is all that is left, and it perches rather than docks — see
          RewardPerch. Friends moved behind the blue door with the rooms; it is
          somewhere you go and look, not something you practise.
        */}

        <ChildBadge />
      </div>
    </QuietProvider>
  );
}

/* ── Pause ───────────────────────────────────────────────────────────── */

function PauseRoom({ onExit, onGrownUp }: { onExit: () => void; onGrownUp: () => void }) {
  const art = artRoomFor(PAUSE_ROOM);
  return (
    <div className="relative min-h-[100svh] w-full overflow-hidden" style={{ fontFamily: FONT }}>
      <RoomScene room={art} dim={0.2} />
      <div className="absolute right-3 top-3 z-10"><GrownUpExit onClick={onGrownUp} /></div>
      <div className="relative grid min-h-[100svh] place-items-center px-6">
        <div className="flex max-w-sm flex-col items-center gap-5 text-center">
          {/*
            THE PACER IS THE CALM PLATE — the boy sitting with his eyes shut
            and Chirpy asleep on his shoulder, rather than the standing
            sprite that carries lines everywhere else.

            This is the one room where he is not company but an instrument:
            the child breathes to his rise and fall, so he does NOT get the
            draggable companion treatment the other rooms give him
            (ui/FloatingFeeling). Dragging the thing you are breathing to
            stops it being a thing you can breathe to, and a second boy on
            screen beside this one would be two of him.
          */}
          <motion.img
            src={COMPANY.src}
            alt=""
            aria-hidden
            className="h-36 w-auto"
            draggable={false}
            style={{ filter: 'drop-shadow(0 12px 26px rgba(0,0,0,0.55))' }}
            animate={{ y: [0, -10, 0] }}
            transition={{ repeat: Infinity, duration: 5, ease: 'easeInOut' }}
          />
          <p className="text-[22px] font-extrabold leading-snug" style={{ color: CHROME.text }}>
            Nothing to catch in here.
          </p>
          <p className="text-[15px] font-semibold leading-relaxed" style={{ color: CHROME.textSoft }}>
            Breathe in while he floats up. Out while he comes down. That’s all this room does.
          </p>
          <Cta label="I’m ready" onClick={onExit} accent={art.palette.accent} />
        </div>
      </div>
    </div>
  );
}

/* ── Panels that wrap the existing My Best screens ───────────────────── */

/** The colours the shared My Best screens read; MyBestEveryDay sets the same ones. */
const KID_VARS = {
  '--kid-ink': '#3A2E4F', '--kid-ink-soft': '#8A7E9A', '--kid-line': '#ECE4F2',
  '--kid-accent': '#9B5DE5', '--kid-accent2': '#F15BB5',
} as React.CSSProperties;

function Panel({ children, onClose }: { children: React.ReactNode; onClose: () => void }) {
  return (
    <div className="min-h-[100svh]" style={{ background: 'linear-gradient(180deg,#FDF4FF 0%,#F0F9FF 100%)', color: '#3A2E4F', ...KID_VARS }}>
      <div className="mx-auto max-w-md px-4 pb-28 pt-4 sm:max-w-xl">
        <button onClick={onClose} className="mb-3 min-h-[44px] rounded-full bg-white px-4 py-2 text-[14px] font-bold shadow">
          ← Back home
        </button>
        {children}
      </div>
    </div>
  );
}
