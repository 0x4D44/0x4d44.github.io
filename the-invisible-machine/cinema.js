const clamp = value => Math.max(0, Math.min(value, 1));
const ease = value => clamp(value) ** 2 * (3 - 2 * clamp(value));
const palette = ['#ffbf71', '#80ded8', '#ece8ff'];
const stills = samples(5, number => {
  const image = new Image();
  image.src = `art/${number}.png`;
  return image;
});
const cover = new Image();
cover.src = 'art/cover.png';
const ready = Promise.all([...stills, cover].map(image => image.decode()));
const duration = chapters.at(-1).end;
const chapterAt = time => Math.max(0, chapters.findLastIndex(scene => scene.start <= time));
const experiments = models.map(model => model.run(...model.controls.map(control => control[3])));

function label(ctx, text, left, top, size, colour = '#fff8e9', serif = false) {
  ctx.font = `${size}px ${serif ? 'Georgia, serif' : 'monospace'}`;
  ctx.fillStyle = colour;
  ctx.fillText(text, left, top);
}

function photograph(ctx, shot, phase, time) {
  if (shot === 20) {
    const margin = 42 * phase;
    ctx.drawImage(cover, -margin, -margin * .56, 1280 + margin * 2, 720 + margin * 1.12);
    return;
  }
  const image = stills[shot >> 2];
  const wide = image.width / 2, high = image.height / 2;
  const zoom = 1.055 + .24 * (shot % 2 ? 1 - phase : phase);
  const pan = .5 + .32 * Math.sin(.12 * time);
  ctx.drawImage(image, wide * ((shot % 2) + pan * (1 - 1 / zoom)),
    high * ((shot >> 1) % 2 + .5 * (1 - 1 / zoom)), wide / zoom, high / zoom, 0, 0, 1280, 720);
}

const random = generator();
const dust = samples(3600, () => [random(), random(), random(), random()]);
const tau = Math.PI * 2;

const edits = [
  [[1,16],[3,0]], [[3,1],[4,2]], [[1,2],[2,14]],
  [[1,18],[3,3],[5,2]], [[1,18],[3,3],[4,5]],
  [[1,6],[3,7]], [[0,17],[2,6]], [[1,6],[2,7]],
  [[1,10],[2,8],[4,9]], [[1,8],[2,9],[3,19]], [[2,7],[3,11],[5,8]],
  [[1,9],[3,8],[4,7],[5,10]], [[1,5],[2,12],[3,17],[3.4,6],[4,16]],
  [[0,16],[1,6],[2,13],[3,10],[4,13],[9,12]], [[1,10],[3,19],[4,17],[5,13],[6,14]],
  [[2,16],[3,17],[4,16]], [[1,16],[2,1],[3,2],[3.88,15]]
];

function montage(ctx, scene, index, local, time) {
  const shots = [[0,index===2?20:index===15?1:index===16?17:scene.shot],...edits[index].map(([beat,shot])=>{
    const line = Math.floor(beat);
    const cue = scene.cues[line];
    return [cue-scene.start+(beat-line)*(scene.stops[line]-cue)-(index===15?0:.45),shot];
  })];
  if(index===16) shots.push([scene.end-scene.start-10,20]);
  const active = shots.findLastIndex(([start]) => local >= start);
  for (let number = Math.max(0, active - 1); number <= active; number++) {
    const [start, shot] = shots[number];
    const end = shots[number + 1]?.[0] ?? scene.end - scene.start;
    ctx.globalAlpha = number === active && number && index!==15 ? ease(local - start) : 1;
    photograph(ctx, shot, clamp((local - start) / (end - start + 1)), time);
  }
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'lighter';
  for (let mote = 0; mote < 160; mote++) {
    const [left, top, seed, depth] = dust[mote];
    const speed = index === 5 ? 90 : 11;
    const size = .6 + depth ** 5 * 3;
    ctx.fillStyle = index === 5 ? '#ff8b3477' : '#ffcc831a';
    ctx.beginPath();
    ctx.arc(left * 1280 + Math.sin(time * seed) * 30, 720 - (top * 720 + time * speed * depth) % 720, size, 0, tau);
    ctx.fill();
  }
  ctx.globalCompositeOperation = 'source-over';
}

function frame(ctx, time) {
  const index = chapterAt(time), scene = chapters[index];
  const local = time - scene.start, remaining = scene.end - time;
  const line = Math.max(0,scene.cues.findLastIndex(cue=>cue<=time));
  const span = (scene.cues[line+1] ?? scene.stops[line]) - scene.cues[line];
  const beat = line+(time-scene.cues[line])/span;
  ctx.save();
  ctx.scale(ctx.canvas.width / 1280, ctx.canvas.height / 720);
  ctx.fillStyle = '#03090d';
  ctx.fillRect(0, 0, 1280, 720);
  montage(ctx, scene, index, local, time);
  const description = diagram(ctx,index,beat,time,span);
  ctx.textAlign = 'left';
  if (index === 2 || (index === 16 && remaining < 10)) {
    ctx.globalAlpha = index === 2 ? ease(local / 1.3) * ease((scene.cues[0] - time) / 1.1) : ease((10 - remaining) / 3);
    label(ctx, 'The Invisible', 85, 324, 82, '#fff5e4', true);
    label(ctx, 'Machine', 85, 412, 92, palette[0], true);
    label(ctx, 'M D   F I L M S', 90, 223, 18);
    if (index === 16) label(ctx, 'Fictional memoir  /  Synthetic imagery and voice', 90, 505, 17);
  } else if (index===0 || index===15) {
    ctx.textAlign = 'center';
    ctx.globalAlpha = ease(local) * ease(7 - local);
    ctx.shadowBlur = 10;
    ctx.shadowColor = 'black';
    ctx.fillStyle = '#01070cbb';
    ctx.fillRect(529,74,222,70);
    label(ctx, index===0?'06 : 14':'06 : 16', 640, 125, 37, '#fff8ed', true);
    ctx.shadowBlur = 0;
  }
  ctx.globalAlpha = 1 - ease(local / .75) * ease(remaining / (index === 16 ? 3 : .65));
  ctx.fillStyle = '#03090d';
  ctx.fillRect(0, 0, 1280, 720);
  ctx.restore();
  return description;
}
