import type { ComponentProps } from 'react';
import { ROOM_PILLARS } from '../kit/behaviourPractice';
import { GamesRoom } from './GamesRoom';

/** The Games Room behind its own chunk: the large scenario file arrives only when this opens. */
export default function PracticeRoom(props: Omit<ComponentProps<typeof GamesRoom>, 'pillar'>) {
  return <GamesRoom {...props} pillar={ROOM_PILLARS[props.room.id]} />;
}
