import { useState } from 'react';
import { BellRing } from 'lucide-react';

/** A daily reminder in the person's own calendar: no permissions, no server. */
export function Reminder() {
  const [time, setTime] = useState('07:00');
  const [added, setAdded] = useState(false);

  const add = () => {
    const [h, m] = time.split(':');
    const d = new Date();
    const day = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
    const ics = [
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Mind Gym//Meditation Course//EN', 'BEGIN:VEVENT',
      'UID:mind-gym-daily-practice@skrmblissai.in', `DTSTAMP:${day}T000000Z`,
      // No time zone: the reminder follows the clock wherever the person is.
      `DTSTART:${day}T${h}${m}00`, 'DURATION:PT15M', 'RRULE:FREQ=DAILY',
      'SUMMARY:Mind Gym: a few quiet minutes', 'URL:https://skrmblissai.in',
      'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Time to practise', 'TRIGGER:PT0M', 'END:VALARM',
      'END:VEVENT', 'END:VCALENDAR',
    ].join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
    a.download = 'mind-gym-daily.ics';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    setAdded(true);
  };

  return (
    <details className="mc-card2 mc-fold-card">
      <summary><BellRing size={18} aria-hidden="true" style={{ marginRight: 10 }} /> Remind me every day</summary>
      <p className="mc-small">The same time each day makes it easier to sit down.</p>
      <div className="mc-res__inline">
        <input type="time" className="mc-res__input" aria-label="Reminder time" value={time} onChange={(e) => { setTime(e.target.value || '07:00'); setAdded(false); }} />
        <button type="button" className="mc-btn mc-btn--sm" onClick={add}>Add to calendar</button>
      </div>
      {added && <p className="mc-small" role="status">Open the downloaded file to save it in your calendar.</p>}
    </details>
  );
}
