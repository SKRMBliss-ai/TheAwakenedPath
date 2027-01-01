import { useState } from 'react';
import { Bell } from 'lucide-react';
import { canNotify, clockHour, downloadCalendar, readPlan, savePlan, type Plan } from './reminders';

const Hours = ({ label, value, from, to, onChange }: { label: string; value: number; from: number; to: number; onChange: (h: number) => void }) => (
  <label>{label}<select value={value} onChange={(e) => onChange(Number(e.target.value))}>{Array.from({ length: to - from + 1 }, (_, i) => from + i).map((h) => <option key={h} value={h}>{clockHour(h)}</option>)}</select></label>);

export function Reminders() {
  const [plan, setPlan] = useState(readPlan);
  const [allowed, setAllowed] = useState(() => (canNotify() ? Notification.permission : 'missing'));
  const change = (p: Partial<Plan>) => { const next = { ...plan, ...p }; setPlan(next); savePlan(next); };
  return (
    <details className="hc-remind"><summary><Bell size={22} aria-hidden="true" /><span><b>Reminders</b> {plan.on ? `Every hour, ${clockHour(plan.from)} to ${clockHour(plan.to)}, and at ${clockHour(plan.night)}` : 'Off'}</span></summary>
      <div>
        <label className="ag-tell"><input type="checkbox" checked={plan.on} onChange={(e) => change({ on: e.target.checked })} /><span><b>Remind me while Mind Gym is open</b> Self-Analysis every hour, then your virtues check-in at night.</span></label>
        {plan.on && <div className="hc-hours">
          <Hours label="From" value={plan.from} from={5} to={plan.to} onChange={(from) => change({ from })} />
          <Hours label="Until" value={plan.to} from={plan.from} to={plan.night - 1} onChange={(to) => change({ to })} />
          <Hours label="Nightly" value={plan.night} from={Math.max(17, plan.to + 1)} to={23} onChange={(night) => change({ night })} /></div>}
        {plan.on && allowed === 'default' && <button type="button" className="ag-soft" onClick={() => void Notification.requestPermission().then(setAllowed)}>Also notify me when I’m in another app or tab</button>}
        {plan.on && allowed === 'granted' && <p>Notifications are on. They come while Mind Gym is still open in the background.</p>}
        {allowed === 'denied' && <p>Notifications are blocked for this site. You can allow them in your browser’s settings.</p>}
        <p><b>When Mind Gym is closed</b>, your phone’s calendar can remind you. Each adds four weeks of alerts.</p>
        <div className="ag-actions"><button type="button" className="ag-soft" onClick={() => downloadCalendar('night', plan)}>Add nightly</button><button type="button" className="ag-soft" onClick={() => downloadCalendar('hour', plan)}>Add hourly</button></div>
      </div>
    </details>
  );
}
