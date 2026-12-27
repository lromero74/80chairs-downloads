/* The welcome page: the right download, the hall, and its sound. Without this file the page still has all its words and links. */
import {system, newest, LIST} from './pick.js';
const $ = id => document.getElementById(id), still = matchMedia('(prefers-reduced-motion: reduce)').matches;

const top = () => document.documentElement.classList.toggle('moved', scrollY > 30); top(); addEventListener('scroll', top, {passive: true});

/* ---- the right download ---- */
const row = k => document.querySelector(`[data-kind="${k}"]`), NAMES = {'Mac-Apple-chip': 'your Mac', 'Mac-Intel-chip': 'your Mac', Windows: 'Windows', Linux: 'Linux'};
let mine = 'other';
function offer() {
  const get = $('get'), a = row(mine)?.querySelector('a'), mac = mine.startsWith('Mac'), version = $('version').textContent;
  for (const li of $('files').children) li.classList.toggle('yours', li.dataset.kind === mine || mine === 'Mac' && li.dataset.kind.startsWith('Mac')); for (const li of $('steps').children) li.classList.toggle('yours', mine.startsWith(li.dataset.for));
  const first = [...$('files').children].filter(li => li.classList.contains('yours')); $('files').prepend(...first); $('steps').prepend(...[...$('steps').children].filter(li => li.classList.contains('yours')));
  $('which').hidden = !(mac || mine === 'other'); $('phone').hidden = mine !== 'phone'; $('files').classList.toggle('later', mine === 'phone');
  if (a) { get.href = a.href; get.textContent = `Download for ${NAMES[mine]}`; get.addEventListener('click', () => setTimeout(() => { $('steps').scrollIntoView({block: 'center', behavior: still ? 'auto' : 'smooth'}) }, 600), {once: true}); $('get-note').innerHTML = `Free. Version ${version}, ${row(mine).querySelector('i').textContent} MB. <a href="#download">Another computer?</a>`; $('for-you').textContent = `80Chairs is free. This looks like ${mac ? 'a Mac' : 'a '+NAMES[mine]+' computer'}, so yours comes first.` }
  else if (mine === 'Mac') { get.textContent = 'Download for your Mac'; $('get-note').textContent = 'Free. Next, choose the Apple chip or the Intel chip.'; $('for-you').textContent = '80Chairs is free. This looks like a Mac. There are two kinds, so choose yours.' }
  else if (mine === 'phone') { get.textContent = 'Get it for your computer'; $('get-note').textContent = 'Free for Mac, Windows and Linux computers.'; $('for-you').textContent = '80Chairs is free.' }
}
async function whose() {
  let arch = '', gpu = ''; const nav = navigator;
  try { arch = (await nav.userAgentData?.getHighEntropyValues(['architecture']))?.architecture || '' } catch {}
  if (/Macintosh/.test(nav.userAgent) && !arch) try { const g = document.createElement('canvas').getContext('webgl'); gpu = String(g.getParameter(g.RENDERER)); g.getExtension('WEBGL_lose_context')?.loseContext() } catch {}
  return system({ua: nav.userAgent, touch: nav.maxTouchPoints, arch, gpu});
}
mine = await whose(); offer();
fetch(LIST, {signal: AbortSignal.timeout?.(8000)}).then(r => r.json()).then(newest).then(n => { if (!n) return; for (const [k, f] of Object.entries(n.files)) { row(k).querySelector('a').href = f.url; row(k).querySelector('i').textContent = f.mb } $('version').textContent = n.version; offer() }).catch(() => {});      // the links in the page stay

$('send').addEventListener('click', async () => {
  const url = 'https://80chairs.com/'; try { if (navigator.share) return void await navigator.share({title: '80Chairs', text: 'A whole orchestra, made of code', url}) } catch (e) { if (e.name === 'AbortError') return }
  try { await navigator.clipboard.writeText(url); $('sent').textContent = 'The link is copied.' } catch { $('sent').textContent = 'The address is 80chairs.com' }
});

for (const b of document.querySelectorAll('.coins button')) b.addEventListener('click', async () => {
  const code = b.previousElementSibling, coin = b.closest('li').querySelector('h3').textContent;
  try { await navigator.clipboard.writeText(code.textContent); $('copied').textContent = `The ${coin} address is copied.` }
  catch { getSelection().selectAllChildren(code); $('copied').textContent = `Copying didn't work. The ${coin} address is selected, so copy it yourself.` }
});

/* ---- the hall ---- */
const data = await (await fetch('hall.json')).json(), {names, seats, levels, fps} = data, tune = new Audio(), one = new Audio(), tip = $('tip'), stage = document.querySelector('.hall'); tune.preload = one.preload = 'none'; tune.src = 'sound/lantern.mp3';
const track = names.map(([id]) => levels[id] || ''), count = names.map((_, i) => seats.filter(s => s[3] === i).length); let room = null;
for (const [i, [, say]] of [...names.entries()].sort((a, b) => a[1][1].localeCompare(b[1][1]))) $('who').add(new Option(say, i));

const heard = (t, bad = false) => { $('heard').textContent = t; $('heard').classList.toggle('bad', bad) };
const sorry = e => { if (e.name !== 'AbortError') heard("The sound couldn't start. Please try again.", true) };      // AbortError: they already chose the next one
function stop() { tune.pause(); shown() }
function shown() { const on = !tune.paused && !tune.ended; $('play').setAttribute('aria-pressed', on); $('play').lastElementChild.textContent = on ? 'Pause' : 'Play the orchestra'; room?.play(on ? who => { const f = tune.currentTime*fps, s = track[who], a = +s[f|0] || 0, b = +s[(f|0)+1] || 0; return (a+(b-a)*(f%1))/9 } : null) }
$('play').addEventListener('click', () => { if (!tune.paused) return stop(); one.pause(); heard(''); tune.play().then(shown, sorry) });
for (const e of ['play', 'pause', 'ended']) tune.addEventListener(e, shown); tune.addEventListener('timeupdate', () => { $('done').style.transform = `scaleX(${tune.duration ? tune.currentTime/tune.duration : 0})` });

function pick(i) {
  stop(); const [id, say] = names[i]; one.src = `sound/${id.replaceAll(' ', '-')}.mp3`; one.play().catch(sorry); $('who').value = i; room?.light(i, 4.4);
  heard(count[i] > 1 ? `${say}, ${count[i]} chairs` : say); show(i);
}
let away; function show(i, x, y) { if (x === undefined) return; tip.textContent = names[i][1]; tip.hidden = false; tip.style.transform = `translate(${Math.min(x, innerWidth-tip.offsetWidth-8)}px, ${y}px)`; clearTimeout(away) }
$('who').addEventListener('change', e => { if (e.target.value !== '') pick(+e.target.value) });

const over = (i, x, y) => { if (i === null) tip.hidden = true; else show(i, x+14, y-38) };
const far = () => { const b = stage.getBoundingClientRect(); return -b.top/Math.max(1, b.height-innerHeight) };
const start = async () => {
  if (new URLSearchParams(location.search).has('flat')) return;
  try { const {hall} = await import('./hall.js'); room = hall($('hall'), seats, {still, over, pick}); room.scroll(far()); addEventListener('scroll', () => { room.scroll(far()); tip.hidden = true }, {passive: true}); stage.classList.add('live'); shown() }
  catch (e) { console.info('No 3D here, so the picture stays.', e.message); $('chair-say').textContent = 'Or choose a player to hear who sits there. Each one has a few notes ready.' }
};
start();
