import { CATEGORISED_SCENARIOS, type BehaviourPillar, type PillarScenario } from '../../../../assets/mind-gym-180-balanced-behaviour-scenarios';
import { useLiveContent, type LiveGame } from './liveContent';

/*
  Kept apart from kit/liveContent so the large built-in question file is only
  downloaded with the Games Room, not with the home page.
*/

const BUILT_IN_GAME_IDS = new Set(CATEGORISED_SCENARIOS.map((s) => s.id));

/** The Games Room's questions for one room, with admin changes, hidden ones and new ones applied. */
export function withLiveGames(pillar: BehaviourPillar, age: number | undefined, base: PillarScenario[]): PillarScenario[] {
  const games = useLiveContent.getState().games;
  if (!games.length) return base;
  const byId = new Map(games.map((g) => [g.id, g]));
  const builtIn = base
    .filter((s) => !byId.get(s.id)?.hidden)
    .map((s) => byId.get(s.id) ?? s);
  const fits = (g: LiveGame) => age === undefined
    || ((g.minAge === undefined || age >= g.minAge) && (g.maxAge === undefined || age <= g.maxAge));
  const added = games.filter((g) => !g.hidden && g.pillar === pillar && !BUILT_IN_GAME_IDS.has(g.id) && fits(g));
  const merged = [...builtIn, ...added];
  return merged.length ? merged : base;
}
