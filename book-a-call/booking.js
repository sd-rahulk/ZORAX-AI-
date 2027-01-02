const get = id => document.getElementById(id);
const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
const dayFormat = new Intl.DateTimeFormat('en-US', {dateStyle:'full'});
const timeFormat = new Intl.DateTimeFormat('en-US', {timeStyle:'short'});
const context = new URLSearchParams(location.hash.slice(1)).get('context')?.slice(0, 300);
const request = get('request');
const feedback = get('status');
const today = new Date();
const first = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
const limit = new Date(first);
limit.setDate(limit.getDate() + 89);

function selectable(date) {
  return date >= first && date <= limit && date.getDay() !== 0 && date.getDay() !== 6;
}

let selected = new Date(first);
while (!selectable(selected)) selected.setDate(selected.getDate() + 1);

function choice(text, label) {
  const button = document.createElement('button');
  button.textContent = text;
  button.setAttribute('aria-label', label);
  button.setAttribute('aria-pressed', 'false');
  return button;
}

function selectDay(date, button) {
  selected = date;
  get('days').querySelector('[aria-pressed="true"]')?.setAttribute('aria-pressed', 'false');
  button.setAttribute('aria-pressed', 'true');
  get('date-label').textContent = dayFormat.format(date);
  request.disabled = true;
  feedback.hidden = true;
  const slots = get('slots');
  slots.replaceChildren();
  slots.scrollTop = 0;
  for (let minutes = 8 * 60; minutes <= 21 * 60; minutes += 30) {
    const start = new Date(date);
    start.setHours(0, minutes, 0, 0);
    const time = timeFormat.format(start);
    const slot = choice(time, time);
    slot.addEventListener('click', () => {
      slots.querySelector('[aria-pressed="true"]')?.setAttribute('aria-pressed', 'false');
      slot.setAttribute('aria-pressed', 'true');
      const when = dayFormat.format(start) + ' at ' + time;
      get('date-label').textContent = when;
      const body = [
        'Hi Elodie,', '',
        'Could we schedule a 30-minute mortgage workflow review on ' + when + ' (' + zone + ')?',
        'UTC start: ' + start.toISOString(), '',
        ...(context ? ['I’d like to discuss: ' + context, ''] : []),
        'Please confirm or suggest another time. Thanks!'
      ].join('\r\n');
      feedback.hidden = true;
      request.disabled = false;
      request.onclick = () => {
        const subject = 'Mortgage workflow review request — ' + when;
        feedback.textContent = 'If your email app didn’t open, send this to elodie@zoraxai.com:\n\n' + body;
        feedback.hidden = false;
        location.href = 'mailto:elodie@zoraxai.com?subject=' + encodeURIComponent(subject)
          + '&body=' + encodeURIComponent(body);
      };
    });
    slots.append(slot);
  }
}

function renderMonth(offset) {
  const month = new Date(selected.getFullYear(), selected.getMonth() + offset, 1);
  const end = new Date(month.getFullYear(), month.getMonth() + 1, 0);
  const days = get('days');
  get('month').textContent = month.toLocaleDateString('en-US', {month:'long', year:'numeric'});
  days.replaceChildren();
  let active;
  for (let n = 1; n <= end.getDate(); n++) {
    const date = new Date(month.getFullYear(), month.getMonth(), n);
    const button = choice(n, dayFormat.format(date));
    if (n === 1) button.style.gridColumnStart = month.getDay() + 1;
    button.disabled = !selectable(date);
    button.addEventListener('click', () => selectDay(date, button));
    days.append(button);
    if (!button.disabled && !active) active = {date, button};
  }
  selectDay(active.date, active.button);
  const previous = new Date(month);
  const next = new Date(end);
  do { previous.setDate(previous.getDate() - 1); } while ([0,6].includes(previous.getDay()));
  do { next.setDate(next.getDate() + 1); } while ([0,6].includes(next.getDay()));
  get('previous').disabled = previous < first;
  get('next').disabled = next > limit;
}

get('zone').textContent = 'Your time zone · ' + zone.replaceAll('_', ' ');
get('previous').addEventListener('click', () => renderMonth(-1));
get('next').addEventListener('click', () => renderMonth(1));
renderMonth(0);
document.querySelector('.booking').hidden = false;
