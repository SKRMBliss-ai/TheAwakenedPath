import { useState } from 'react';
import { Screen, type GameProps } from '../kit';
import { clock, useSeconds } from '../time';

const LENGTH = 180;
const LINES = [
  [0, 'Let your shoulders drop. You can put it down for three minutes.'],
  [25, 'Notice one steady sound. A fan, the traffic, your own breath.'],
  [60, 'Thoughts will come. Let them pass, and go back to the sound.'],
  [110, 'Nothing to work out. Nothing to feel but this.'],
  [160, 'In your own time, come back to the room.'],
] as const;

export function Meditation({ paused, onFinish }: GameProps) {
  const [on, setOn] = useState(false);
  const seconds = useSeconds(on && !paused);
  const over = seconds >= LENGTH;
  if (!on) {
    return (
      <Screen title="Let’s put it all down." lead="Sit or lie however is comfortable. The only plan is to quieten the thinking for three minutes.">
        <button type="button" className="ag-main" onClick={() => setOn(true)}>I’m ready to be quiet</button>
      </Screen>
    );
  }
  const line = LINES.filter(([at]) => seconds >= at).at(-1)![1];
  return (
    <Screen title={over ? 'Welcome back.' : 'Resting'}>
      <div className={`ag-orb${over ? '' : ' is-on'}`} aria-hidden="true"><span>{over ? '' : clock(LENGTH - seconds)}</span></div>
      <p key={line} className="ag-scene" role="status">{over ? 'Take one ordinary breath before you move.' : line}</p>
      <button type="button" className={over ? 'ag-main' : 'ag-soft'} onClick={() => onFinish(over ? 'Three quiet minutes. That’s a proper rest.' : 'A shorter rest is still a rest.')}>{over ? 'Open my eyes' : 'Finish early'}</button>
    </Screen>
  );
}
