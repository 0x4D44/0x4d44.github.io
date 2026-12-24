// The page's own script: controls, map, labels, and the hand-over from the poster to the live city.
import { PLACES, PADS, placeOf, placeTop } from './places.js';
import { PARTS } from './parts.js';
import { drawMap } from './map.js';
import { pavingFigure, slicedFigure } from './figures.js';

const $ = (id) => document.getElementById(id),
  root = document.documentElement;
const still = matchMedia('(prefers-reduced-motion: reduce)').matches,
  touch = matchMedia('(pointer: coarse)').matches;
const small = (touch && Math.min(screen.width, screen.height) < 820) || (navigator.deviceMemory || 8) < 4;
const box = $('city'),
  view = $('view'),
  canvas = $('stage'),
  poster = $('poster'),
  load = $('load'),
  title = $('where'),
  say = $('say'),
  slice = $('slice'),
  hour = $('hour');
const intro = { title: title.innerHTML, say: say.innerHTML, src: poster.src, alt: poster.alt };
if (touch) $('how').textContent = $('how').textContent.replace('scroll or pinch', 'pinch').replace('double-click', 'double-tap');
const how = $('how'),
  HOW = how.textContent;
let city = null,
  free = false,
  back = null,
  touring = 0,
  dead = false;
const narrow = matchMedia('(max-width: 640px) and (min-height: 481px), (max-width: 640px) and (max-aspect-ratio: 1249/1000)'), // as in page.css
  mapbox = $('mapbox');

// ---------------------------------------------------------------- places and pads
const button = (text, act, data) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = text;
  Object.assign(b.dataset, data);
  b.addEventListener('click', () => {
    tour(false);
    act();
  });
  return b;
};
const chips = $('chips'),
  near = $('near');
chips.replaceChildren(...PLACES.map((p) => button(p.name.replace(/^The (?!whole)/, ''), () => visit(p.id), { place: p.id })));
// from pad to pad along one axis after the other: after eight steps you are back where you started
let steps = 0;
const onto = button('Step on a pad', () => step(now.pad === null ? 14 : now.pad ^ (1 << (steps++ % 4))));
onto.className = 'move';
const mount = button('Ride a paving stone', () => ride());
mount.className = 'move';
chips.children[1].after(mount, onto);
const map = drawMap($('map'), {
  place: (id) => {
    tour(false);
    visit(id);
  },
  pad: (id) => {
    tour(false);
    step(id);
  },
});

let pending = null,
  now = { place: 'city', pad: null },
  ownHour = false, // every place shows itself at its best hour, until the visitor sets one
  lent = false; // the tour has moved the slice, and nobody has touched it since
/** Whoever stops the tour keeps the slice as it is, to look round, and gets the city back as it was with the next place. */
function giveBack() {
  if (lent) city.setW(0, 1.6);
  lent = false;
}
function visit(id, foot = false) {
  const p = placeOf(id),
    h = ((foot && p.foot) || p).hour,
    go = (instant) => {
      if (h !== undefined && !ownHour) city.setHour(h, instant ? 0 : 3);
      city.go(id, { foot, instant });
    };
  if (dead) picture(id);
  else if (city) {
    giveBack();
    go(false);
  } else pending = () => go(true);
  told({ place: id, pad: null, foot: foot && !!p.foot });
}
function step(id) {
  if (dead) picture('pad');
  else if (city) {
    giveBack();
    city.stand(id);
  } else pending = () => city.stand(id, { instant: true });
  told({ place: null, pad: id });
}
/** The hover tour: a stone of the paving carries the visitor through the city, indoors and out. */
function ride(part = 0) {
  if (dead) return;
  if (!free) open(mount);
  ownHour = false;
  if (city) {
    giveBack();
    city.board(part);
    if (document.activeElement === mount) canvas.focus({ preventScroll: true }); // so that the space bar pauses, and does not begin anew
  } else {
    pending = () => city.board(part);
    told({ place: 'ride', pad: null, part });
  }
}
const pause = button('', () => hold(!waiting()));
pause.id = 'pause';
pause.innerHTML =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="stop" d="M6 4h4.4v16H6zM13.6 4H18v16h-4.4z"/><path class="go" d="M7 3.6 20 12 7 20.4z"/></svg><span></span>';
const halts = () => now.place === 'ride' && !still && !!PARTS[(now.part || 0) + 1];
/** The pause button stands with the text of the ride, or in the corner while the panels are hidden. */
function seat() {
  if (!halts()) pause.remove();
  else if (root.classList.contains('bare')) $('corner').prepend(pause);
  else if (pause.parentNode !== near) near.prepend(pause);
}
const waiting = () => !!city?.rig.ride && city.rig.ride.go === 0;
/** Pause the ride, or resume it. */
function hold(yes) {
  const r = city?.rig.ride;
  if (!r || still) return;
  r.go = yes ? 0 : 1;
  pause.lastChild.textContent = yes ? 'Resume the ride' : 'Pause the ride';
  pause.classList.toggle('held', yes);
  city.wake();
}
const chase = button('', () => follows(!city.chase));
/** Let the slice go with the ball. */
function follows(yes) {
  if (!city) return;
  if (city.chase !== yes) city.follow(yes);
  chase.textContent = yes ? 'Let the ball go' : 'Follow the ball';
  chase.setAttribute('aria-pressed', yes);
}
// the score of the match, for those who are at it
const tally = document.createElement('p');
tally.id = 'score';
tally.innerHTML = '<span>Violet</span><b></b><i>:</i><b></b><span>Amber</span>';
/** Brings the score up to date. */
function count() {
  if (!tally.parentNode || !city) return;
  tally.querySelectorAll('b').forEach((b, k) => {
    const n = String(city.score[k]);
    if (b.textContent !== n) b.textContent = n;
  });
}
/** Says where the visitor is: title, text, pressed buttons, the map and the address. */
function told(at) {
  now = at;
  map.set(at);
  $('plate').className = at.place === 'city' ? 'home' : at.place === 'ride' ? 'ride' : at.pad !== null ? 'pad' : '';
  how.textContent =
    at.place === 'ride'
      ? still
        ? 'Drag to look round.'
        : `Drag to look round.${touch || !halts() ? '' : ' The space bar pauses the ride and resumes it.'}`
      : HOW;
  const p = at.place && placeOf(at.place),
    held = near.contains(document.activeElement);
  for (const b of chips.children) {
    const on = b === onto ? at.pad !== null : b === mount ? at.place === 'ride' : b.dataset.place === at.place;
    b.setAttribute('aria-pressed', on);
    if (on && free) b.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }
  near.replaceChildren();
  if (at.pad !== null) {
    const q = PADS[at.pad];
    title.textContent = q.ring === 'inner' ? 'Forum pad' : 'Outer pad';
    say.textContent = `This is a teleport pad, between the ${q.sides[0]} and the ${q.sides[1]}. ${dead ? 'You can stand on it only in the live city.' : 'From here you can step to its four neighbours:'}`;
    if (!dead)
      near.replaceChildren(
        ...q.next.map((n) => {
          const b = button('', () => step(n));
          PADS[n].short.split(/(?<=[:/]) /).forEach((w, i) => b.append(...(i ? [' ', document.createElement('br'), w] : [w])));
          return b;
        }),
      ); // on a phone every word has a line of its own
  } else if (at.place === 'ride') {
    const i = at.part || 0,
      q = PARTS[i],
      next = PARTS[i + 1];
    title.textContent = q.name;
    say.textContent = q.say;
    hold(waiting());
    if (q.id === 'match' && !still) {
      follows(!!city?.chase);
      near.append(chase);
    }
    if (next) near.append(button(`On to ${next.to}`, () => ride(i + 1)));
    else near.append(button('Ride again', () => ride()));
    near.append(button('Get off', () => visit(q.at || 'city')));
  } else if (p && p.id !== 'city') {
    title.textContent = p.name;
    say.textContent = p.say;
    if (p.foot && !dead) near.append(button(at.foot ? 'Back up into the air' : p.foot.say || 'Stand in front of it', () => visit(p.id, !at.foot)));
    if (p.id === 'eighty' && !dead) near.append(button('Watch the match', () => ride(PARTS.length - 1)));
  } else if (p) {
    title.innerHTML = intro.title;
    say.innerHTML = intro.say;
    if (!small && !dead) near.append(button('Ride through the city', () => ride()));
  } else {
    title.textContent = 'A closer look';
    say.textContent = `Double-${touch ? 'tap' : 'click'} again to come nearer, or choose a place.`;
  }
  if (!dead && city && (at.place === 'eighty' || (at.place === 'ride' && PARTS[at.part || 0].id === 'match'))) near.before(tally);
  else tally.remove();
  count();
  seat();
  if (at.place !== 'ride' || PARTS[at.part || 0].id !== 'match') follows(false);
  if (held) (near.firstElementChild || canvas).focus({ preventScroll: true });
  requestAnimationFrame(centre);
  const h = at.pad !== null ? `pad-${at.pad}` : at.place && at.place !== 'city' ? `${at.foot ? 'by' : 'at'}-${at.place}` : '';
  quiet = h;
  try {
    if (h !== location.hash.slice(1) && (h || PLACE.test(location.hash)))
      history.replaceState(history.state, '', h ? '#' + h : location.pathname + location.search);
  } catch {
    /* a sandboxed page may not touch its address */
  }
}
let quiet = '';
/** #at-odeon is the view from the air, #by-odeon the one from the ground, #pad-14 a teleport pad. */
const PLACE = /^#(at|by|pad)-([a-z0-9]+)$/;
function follow(h) {
  const [, k, id] = PLACE.exec(h) || [];
  if (!k || (k === 'pad' ? !PADS[+id] : id !== 'ride' && !placeOf(id))) return false;
  tour(false);
  if (k === 'pad') step(+id);
  else if (id === 'ride') ride();
  else visit(id, k === 'by');
  return true;
}

// ---------------------------------------------------------------- sliders
const clock = (h) => {
  const m = Math.round(h * 60) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
};
const depth = (w) => (Math.abs(w) < 0.02 ? 'here' : w < 0 ? `kata ${Math.abs(w).toFixed(2)}` : `ana ${w.toFixed(2)}`);
const paving = pavingFigure($('paving')),
  sliced = slicedFigure($('sliced'));
const twins = [slice, $('slice2'), $('slice3')],
  outs = ['sliceOut', 'sliceOut2', 'sliceOut3'].map($);
function setSlice(w, from) {
  if (Math.abs(w) < 0.025) w = 0;
  for (const s of twins) {
    if (s !== from) s.value = w;
    s.setAttribute('aria-valuetext', depth(w));
  }
  for (const o of outs) o.textContent = depth(w);
  paving.set(w);
  sliced.set(w);
}
for (const s of twins)
  s.addEventListener('input', () => {
    tour(false);
    lent = false;
    if (city?.chase) follows(false);
    const w = +s.value;
    setSlice(w, s);
    city?.setW(Math.abs(w) < 0.025 ? 0 : w);
  });
const setHourLabel = (h) => {
  $('hourOut').textContent = clock(h);
  hour.setAttribute('aria-valuetext', clock(h));
};
hour.addEventListener('input', () => {
  ownHour = true;
  tour(false);
  setHourLabel(+hour.value);
  city?.setHour(+hour.value);
});
setSlice(+slice.value);
setHourLabel(+hour.value);
// a finger that set out to scroll the page has not chosen a value: the old one comes back
for (const s of [...twins, hour]) {
  let was = null;
  s.addEventListener(
    'pointerdown',
    () => {
      was = [s.value, ownHour];
    },
    true,
  );
  s.addEventListener('pointercancel', () => {
    if (!was || s.value === was[0]) return;
    s.value = was[0];
    s.dispatchEvent(new Event('input'));
    ownHour = was[1];
  });
}

// ---------------------------------------------------------------- the window to itself
const bare = $('bare'),
  behind = document.querySelectorAll('body > nav, body > main, body > footer, .skip');
bare.addEventListener('click', () => {
  const on = root.classList.toggle('bare');
  bare.textContent = on ? 'Show panels' : 'Hide panels';
  seat();
  centre();
});
function open(from) {
  if (free) return;
  free = true;
  for (const e of behind) e.inert = true;
  back = from || document.activeElement;
  root.classList.add('free');
  bare.hidden = false;
  $('free').textContent = 'Back to the page';
  chips.querySelector('[aria-pressed=true]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  canvas.focus({ preventScroll: true });
  try {
    history.replaceState({ page: 1 }, '');
    history.pushState({ explore: 1 }, '');
  } catch {
    /* a sandboxed page may have no history of its own */
  }
}
// the phone's own Back leaves the city and not the page
addEventListener('popstate', (e) => {
  if (!free || !e.state?.page) return;
  quiet = location.hash.slice(1);
  close(true);
  told(now);
});
let leaving = 0;
function close(gone) {
  if (!free) return;
  if (!gone && history.state?.explore) {
    // the step back is answered a moment later: a second press must not take another, and if it leads elsewhere the city closes all the same
    if (leaving) return;
    leaving = setTimeout(() => close(true), 400);
    history.back();
    return;
  }
  clearTimeout(leaving);
  leaving = 0;
  mapbox.classList.remove('big');
  free = false;
  for (const e of behind) e.inert = false;
  tour(false);
  root.classList.remove('free', 'bare');
  bare.hidden = true;
  bare.textContent = 'Hide panels';
  $('free').textContent = 'Explore the city';
  seat();
  back?.focus?.({ preventScroll: true });
}
/** On a narrow screen the panels cover the foot of the view: the middle of the picture moves up into the open part. */
function centre() {
  if (!city) return;
  const r = $('plate').getBoundingClientRect(),
    foot = !r.height || !narrow.matches ? 0 : view.getBoundingClientRect().bottom - r.top;
  city.shift(Math.max(0, (foot - (free ? 56 : 0)) / 2));
}
// a phone's map is too small to hit: the first tap opens it, the next one goes there
mapbox.addEventListener(
  'click',
  (e) => {
    if (mapbox.classList.contains('big')) {
      setTimeout(() => mapbox.classList.remove('big'));
      return;
    }
    if (touch && free && $('map').clientWidth < 240) {
      e.stopPropagation();
      mapbox.classList.add('big');
    }
  },
  true,
);
// a page that was enlarged with two fingers must be shrinkable again, also from the city
const lens = window.visualViewport;
lens?.addEventListener('resize', () => root.classList.toggle('zoomed', lens.scale > 1.02));
$('free').addEventListener('click', () => (free ? close() : open($('free'))));
addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && free) close();
  if (e.key === ' ' && now.place === 'ride' && (e.target === canvas || e.target === document.body)) {
    e.preventDefault();
    hold(!waiting());
  }
});
for (const a of document.querySelectorAll('a[href^="#at-"], a[href^="#by-"], a[href^="#pad-"]'))
  a.addEventListener('click', (e) => {
    e.preventDefault();
    if (dead) {
      box.scrollIntoView({ block: 'start' });
      title.tabIndex = -1;
      title.focus({ preventScroll: true });
    } else open(a);
    follow(a.getAttribute('href'));
  });
addEventListener('hashchange', () => {
  if (location.hash.slice(1) === quiet) return;
  if (follow(location.hash)) box.scrollIntoView({ block: 'start' });
});

// ---------------------------------------------------------------- the tour: one day, from sunrise to night
// a place (or the number of a pad), the hour, and then: on foot, or how far the slice is moved once the visitor has had a look
const ROUTE = [
  ['odeon', 6.9],
  ['thermae', 8, 'foot'],
  ['castellum', 9],
  ['arch', 9.6, -1],
  [14, 10.2],
  [10, 10.4],
  [9, 10.7],
  ['tabularium', 11, 0.8],
  ['umbilicus', 13.5, -1],
  ['basilica', 16.9],
  ['portus', 17.4, 'foot'],
  ['gate', 17.8],
  ['eighty', 19.2],
  ['lift', 21.5],
  ['city', 22],
];
const tourButton = $('tour'),
  wait = (ms) => new Promise((r) => setTimeout(r, ms)),
  sayTour = (on, text) => {
    tourButton.setAttribute('aria-pressed', on);
    tourButton.textContent = text;
  };
async function tour(on) {
  if (!on) {
    if (touring) {
      if (touring < 0) pending = null;
      touring = 0;
      sayTour(false, 'Take the tour');
    }
    return;
  }
  if (!city) {
    touring = -1;
    pending = () => tour(true);
    return sayTour(true, 'Tour starts soon');
  }
  const me = ++tourId,
    here = () => touring === me;
  touring = me;
  ownHour = false;
  sayTour(true, 'Stop the tour');
  for (const [id, h, how] of ROUTE) {
    const pad = typeof id === 'number',
      foot = how === 'foot';
    if (city.w) city.setW(0, 1.6);
    lent = false;
    city.setHour(h, 3.4);
    const t = pad ? city.stand(id) : city.go(id, { foot });
    told(pad ? { place: null, pad: id } : { place: id, pad: null, foot });
    await t;
    if (!here()) return;
    if (id === 'city') break;
    if (how && !foot) {
      await wait(2600);
      if (!here()) return;
      city.setW(how, 3.2);
      lent = true;
      await wait(7600);
    } else if (id === 'gate' && !still) {
      const t = city.time + city.nextJump(),
        end = performance.now() + 60000;
      while (here() && city.time < t && performance.now() < end) {
        city.wake();
        await wait(200);
      }
    } // by the city's own clock, which a slow machine holds back, or stops when nothing seems to happen
    else await wait(pad ? 4200 : 8500);
    if (!here()) return;
  }
  tour(false);
}
let tourId = 0,
  rideHour = null;
tourButton.addEventListener('click', () => tour(!touring));

// ---------------------------------------------------------------- names in the view
const names = $('names'),
  tags = [],
  panels = ['plate', 'mapbox', 'dock', 'corner', 'sound'].map($);
let covered = [],
  round = 0,
  peek = 0;
for (const p of PLACES) if (placeTop(p)) tags.push({ p: placeTop(p), kind: 'place', id: p.id, text: p.name });
for (const q of PADS) tags.push({ p: [q.x, q.y + 3.4, q.z], kind: 'pad', id: q.id, text: q.short });
for (const t of tags) {
  const b = (t.el = button(t.text, () => (t.kind === 'pad' ? step(t.id) : visit(t.id))));
  b.className = t.kind;
  b.tabIndex = -1;
  b.hidden = true;
  names.append(b);
}
function tag() {
  const W = canvas.clientWidth,
    H = canvas.clientHeight,
    taken = [],
    pad = city.pad,
    show = (free || (touch ? performance.now() < peek : view.matches(':hover'))) && !city.rig.busy,
    far = city.rig.now.dist > 330;
  if (show && round++ % 20 === 0) {
    const c = canvas.getBoundingClientRect();
    covered = panels
      .map((e) => e.getBoundingClientRect())
      .filter((r) => r.width)
      .map((r) => [r.left - c.left, r.top - c.top, r.right - c.left, r.bottom - c.top]);
  }
  const list = tags
    .map((t) => {
      const want = show && (t.kind === 'pad' ? pad !== null && PADS[pad].next.includes(t.id) : pad === null && far && city.place !== 'lift'),
        q = want ? city.project(t.kind === 'pad' ? [t.p[0], PADS[t.id].y + 3.4, t.p[2]] : t.p) : null;
      return { t, q };
    })
    .sort((a, b) => (a.q?.z ?? 9) - (b.q?.z ?? 9));
  for (const { t, q } of list) {
    const w = t.w || 120;
    let ok = !!q && q.x > 24 && q.x < W - 24 && q.y > 36 && q.y < H - 8;
    if (ok) q.x = Math.min(W - w / 2 - 6, Math.max(w / 2 + 6, q.x));
    if (ok)
      for (const r of taken)
        if (Math.abs(r.x - q.x) < (r.w + w) / 2 + 8 && Math.abs(r.y - q.y) < 34) {
          ok = false;
          break;
        }
    if (ok)
      for (const [x0, y0, x1, y1] of covered)
        if (q.x + w / 2 > x0 && q.x - w / 2 < x1 && q.y > y0 && q.y - 34 < y1) {
          ok = false;
          break;
        }
    if (ok) {
      taken.push({ x: q.x, y: q.y, w });
      t.el.style.transform = `translate(${q.x.toFixed(1)}px, ${q.y.toFixed(1)}px) translate(-50%, -100%)`;
    }
    if (t.el.hidden === ok) {
      t.el.hidden = !ok;
      if (ok && !t.w) t.w = t.el.offsetWidth;
    }
  }
}

// ---------------------------------------------------------------- without the live city
/** The picture of a place in the city's stead; of the whole city where there is none. */
function picture(id) {
  const f = id && document.querySelector(`[data-still="${id}"] img`);
  poster.src = f ? f.currentSrc || f.src : intro.src;
  poster.alt = f ? f.alt : intro.alt;
}
const onlyLive = [onto, mount, ...chips.querySelectorAll('[data-place=lift], [data-place=gate]'), tourButton];
function giveUp(text) {
  dead = true;
  tour(false);
  root.classList.add('dead');
  load.setAttribute('aria-live', 'polite');
  load.textContent = text;
  load.className = 'stay';
  slice.disabled = hour.disabled = true;
  for (const b of onlyLive) b.hidden = true;
  poster.classList.remove('gone');
  picture(now.pad === null ? now.place : 'pad');
  told(now);
}
function goOn() {
  dead = false;
  root.classList.remove('dead');
  load.className = 'gone';
  slice.disabled = hour.disabled = false;
  for (const b of onlyLive) b.hidden = false;
  poster.classList.add('gone');
  if (now.place === 'ride') city.board(now.part);
  else if (now.pad !== null) city.stand(now.pad, { instant: true });
  else if (now.place) city.go(now.place, { foot: now.foot, instant: true });
  told(now);
}

// ---------------------------------------------------------------- start
async function start() {
  const probe = document.createElement('canvas').getContext('webgl2');
  if (!probe) return giveUp('This browser cannot draw the live city (it needs WebGL 2), so the place buttons show pictures instead.');
  probe.getExtension('WEBGL_lose_context')?.loseContext();
  try {
    load.textContent = 'Loading the city';
    const { City } = await import('./live.js'),
      { bindHands } = await import('./rig.js'),
      { Sound } = await import('./sound.js');
    const c = new City(canvas, { still, small });
    c.hour = +hour.value;
    c.w = +slice.value || 0;
    await c.load((name, f) => {
      load.textContent = name ? `Building ${name}` : 'Lighting the city';
      load.style.setProperty('--done', f.toFixed(3));
    });
    city = c;
    c.setHour(+hour.value);
    c.setW(+slice.value || 0); // both may have been moved while the stones were going up
    bindHands(canvas, c.rig, {
      free: () => free,
      wake: (mine = true) => {
        if (dead) return;
        c.wake();
        mapbox.classList.remove('big');
        if (mine) {
          c.rig.drift = 0;
          tour(false);
        }
      },
      tap: (e) => {
        if (!touch || dead) return;
        const t = tags.find((t) => {
          const r = !t.el.hidden && t.el.getBoundingClientRect();
          return r && e.clientX > r.left - 4 && e.clientX < r.right + 4 && e.clientY > r.top - 7 && e.clientY < r.bottom + 7;
        });
        if (t) t.el.click();
        else peek = performance.now() + 8000;
      },
    }); // a finger on a name may also turn the city, so names let it through and get only the tap. In the page a tap shows them for a while
    canvas.addEventListener('dblclick', (e) => {
      if (dead || c.rig.ride) return;
      tour(false);
      c.approach(e.clientX, e.clientY);
    });
    for (const k of ['pointerenter', 'pointerleave']) view.addEventListener(k, () => c.wake()); // names come and go with the pointer, also where nothing else moves
    const sound = new Sound(c),
      speaker = $('sound');
    speaker.hidden = !(window.AudioContext || window.webkitAudioContext);
    speaker.addEventListener('click', () => speaker.setAttribute('aria-pressed', sound.toggle()));
    c.on('place', told)
      .on('frame', () => {
        const n = c.camera.position;
        map.look(n.x, n.z, c.rig.now.yaw);
        tag();
        count();
        if (c.rig.ride && now.place === 'ride') {
          if (c.part !== now.part) told({ place: 'ride', pad: null, part: c.part });
          const h = c.rig.ride.at.hour;
          if (!ownHour && h !== null && h !== rideHour) c.setHour((rideHour = h), 6);
        } else rideHour = null;
      })
      .on('lost', () => giveUp('The graphics driver stopped the live city. If it does not come back by itself, reload the page.'))
      .on('back', () => {
        goOn();
        sound.check();
      });
    c.on('w', (w) => {
      if (touring || !twins.includes(document.activeElement)) setSlice(w);
    }).on('hour', (h) => {
      if (touring || document.activeElement !== hour) {
        hour.value = h;
        setHourLabel(h);
      }
    });
    new ResizeObserver(() => {
      centre();
      c.resize();
    }).observe(canvas);
    new IntersectionObserver(
      (l) => {
        c.show(l.at(-1).isIntersecting); // out and back within a frame come together
        sound.check();
      },
      { rootMargin: '80px' },
    ).observe(view);
    c.resize();
    if (pending) {
      c.meet = 0;
      const go = pending;
      pending = null;
      go();
    } else if (!still && !c.w) {
      c.breathe();
      c.settle();
    }
    c.wake();
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        poster.classList.add('gone');
        load.className = 'gone';
      }),
    );
  } catch (e) {
    console.error(e);
    giveUp('The live city could not start here, so the place buttons show pictures instead.');
  }
}
if (!follow(location.hash)) told(now);
if (document.readyState === 'complete') setTimeout(start, 60);
else addEventListener('load', () => setTimeout(start, 60));
