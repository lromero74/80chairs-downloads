/* What the page decides by itself: whose computer it is, and which files are the newest. */
export const KINDS = ['Mac-Apple-chip', 'Mac-Intel-chip', 'Windows', 'Linux'], LIST = 'https://raw.githubusercontent.com/lromero74/80chairs-downloads/main/app.json', FILES = 'https://github.com/lromero74/80chairs-downloads/releases/download/';

/* One of KINDS, 'Mac' when the browser won't say which chip (Safari never does), 'phone' for phones and tablets, or 'other'. */
export function system({ua, touch = 0, arch = '', gpu = ''}) {
  if (/iPhone|iPad|iPod|Android/.test(ua) || /Macintosh/.test(ua) && touch > 1) return 'phone';      // an iPad says it is a Mac, but no Mac has a touch screen
  if (/Macintosh/.test(ua)) return arch === 'arm' || /Apple M\d/.test(gpu) ? 'Mac-Apple-chip' : arch === 'x86' || /Intel|AMD|Radeon|NVIDIA/i.test(gpu) ? 'Mac-Intel-chip' : 'Mac';
  return /Windows/.test(ua) ? 'Windows' : /Linux/.test(ua) && !/CrOS/.test(ua) ? 'Linux' : 'other';
}

/* The newest version from the list that the app itself reads, or null if anything in it looks wrong. The links in the page stay then. */
export function newest(list) {
  const v = list?.versions?.[0]; if (!/^\d+\.\d+\.\d+$/.test(v?.version)) return null; const files = {};
  for (const k of KINDS) { const f = v.whole?.[k]; if (!/^[\w-][\w.-]*\.zip$/.test(f?.file) || !(f.size > 0)) return null; files[k] = {url: `${FILES}app-${v.version}/${f.file}`, mb: Math.round(f.size/1e6)} }
  return {version: v.version, files};
}
