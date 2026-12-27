/* Who has been here: tells our own counter that there was a visit, and shows how full the hall is. Nothing about the visitor is sent, only whether this browser is new and how far its clock is from Greenwich. Without the counter this section stays away. */
export const COUNTER = 'https://lq6dweicxzvpsjjwd633d3g7ue0bofjk.lambda-url.us-west-2.on.aws/';      // site/counter
const PLACES = 80, $ = id => document.getElementById(id), n = x => x.toLocaleString('en-US'), many = (x, one, more) => `<b>${n(x)}</b> ${x === 1 ? one : more}`;
const whole = x => Number.isSafeInteger(x) && x >= 0;

/* Every 80 visitors fill the hall once, and the next one starts a new evening. A full hall stays full until then */
export function hall(visitors) { const taken = visitors ? (visitors-1)%PLACES+1 : 0; return {taken, full: (visitors-taken)/PLACES+(taken === PLACES ? 1 : 0)} }
export function words(c) {
  const {taken, full} = hall(c.visitors), times = full === 1 ? 'once' : full === 2 ? 'twice' : `${n(full)} times`;
  const say = !full ? `The hall has 80 chairs, and every new visitor takes one. ${taken === 1 ? 'The first is' : n(taken)+' are'} taken.` : taken === PLACES ? `The hall has 80 chairs, and every new visitor takes one. It has been full ${times}, and it's full right now.` : `The hall has 80 chairs, and every new visitor takes one. It has been full ${times}, and tonight ${taken === 1 ? 'one chair is' : n(taken)+' chairs are'} taken.`;
  return {say, list: [[c.visitors, 'visitor', 'visitors'], [c.visits, 'visit', 'visits'], [whole(c.downloads) && whole(c.updates) ? c.downloads+c.updates : 0, 'download or update', 'downloads and updates'], [c.concerts, 'concert played here', 'concerts played here'], [c.zones, 'time zone', 'time zones']].filter(([x]) => whole(x) && x > 0)};
}
export const sound = c => ['visits', 'visitors', 'concerts', 'zones'].every(k => whole(c?.[k])) && c.visitors > 0 && /^\d{4}-\d\d-\d\d$/.test(c.since);

const quiet = () => navigator.globalPrivacyControl || navigator.doNotTrack === '1' || navigator.webdriver;      // whoever asks not to be counted isn't, and neither are robots
const tell = what => fetch(COUNTER, {method: 'POST', mode: 'no-cors', credentials: 'omit', referrerPolicy: 'origin', keepalive: true, body: JSON.stringify(what)}).catch(() => {});
async function visit() {
  let first = false; try { if (sessionStorage.getItem('counted')) return; sessionStorage.setItem('counted', '1'); first = !localStorage.getItem('been'); localStorage.setItem('been', '1') } catch { }      // a browser that keeps nothing is a visit, never a new visitor
  await tell({what: 'visit', first, zone: -new Date(new Date().getFullYear(), 0, 1).getTimezoneOffset()});
}
async function show() {
  const [c, {seats}] = await Promise.all([COUNTER, 'hall.json'].map(u => fetch(u, {credentials: 'omit', signal: AbortSignal.timeout?.(8000)}).then(r => r.json()))); if (!sound(c)) return;
  const {say, list} = words(c), {taken} = hall(c.visitors); $('seats').innerHTML = seats.map(([x, z], i) => `<circle cx="${x}" cy="${z}" r=".28"${i < taken ? ' class="lit"' : ''}/>`).join('');
  $('community-say').textContent = say; $('community-list').innerHTML = list.map(([x, one, more]) => `<li>${many(x, one, more)}</li>`).join(''); $('community-since').textContent = new Date(c.since+'T12:00:00Z').toLocaleDateString('en-US', {day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC'}); $('community').hidden = false;
}
if (globalThis.document && COUNTER) {
  if (!quiet()) { await visit(); let told = false; $('play').addEventListener('click', () => { if (told) return; told = true; tell({what: 'concert'}) }) }
  show().catch(() => {});
}
