import { Scene } from './scene.mjs';
import { Highlight } from './highlight.mjs';

const $ = id => document.getElementById(id);

// Capture only the game canvas and the synth bus. No device input is needed.
function capture(canvas, music, ready) {
  const manual = typeof globalThis.CanvasCaptureMediaStreamTrack?.prototype.requestFrame === 'function';
  const stream = canvas.captureStream(manual ? 0 : 30);
  const [video] = stream.getVideoTracks();
  const bus = music.bus;
  let output;
  const release = () => {
    if (output) bus.disconnect(output);
    for (const track of stream.getTracks()) track.stop();
  };
  try {
    if (bus) {
      output = music.ctx.createMediaStreamDestination();
      bus.connect(output);
      stream.addTrack(output.stream.getAudioTracks()[0]);
    }
    const mp4 = 'video/mp4;codecs=avc1.42E01F' + (bus ? ',mp4a.40.2' : '');
    const webm = 'video/webm;codecs=vp9' + (bus ? ',opus' : '');
    const mimeType = [mp4, webm].find(type => MediaRecorder.isTypeSupported(type)) || '';
    const recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 4500000 });
    const chunks = [];
    recorder.ondataavailable = e => { if (e.data.size) chunks.push(e.data); };
    recorder.onstop = () => {
      release();
      ready(chunks.length ? new Blob(chunks, { type: recorder.mimeType }) : null);
    };
    recorder.start();
    let sample = -1;
    return {
      frame(elapsed) {
        const next = Math.floor(elapsed * 30);
        if (manual && next > sample) video.requestFrame();
        sample = next;
      },
      stop() {
        if (recorder.state !== 'inactive') recorder.stop();
      },
    };
  } catch (error) {
    release();
    throw error;
  }
}

// Cache the painted sky at video resolution. The gates, ship and lights are
// rendered live at that same resolution, independent of the browser viewport.
function scenery(width, height) {
  const sky = document.querySelector('#sky img');
  const backdrop = document.createElement('canvas');
  backdrop.width = width;
  backdrop.height = height;
  const ctx = backdrop.getContext('2d');
  ctx.fillStyle = '#080a26';
  ctx.fillRect(0, 0, width, height);
  const scale = Math.max(width / sky.naturalWidth, .68 * height / sky.naturalHeight);
  const w = sky.naturalWidth * scale, h = sky.naturalHeight * scale;
  ctx.filter = getComputedStyle(sky).filter;
  ctx.drawImage(sky, (width - w) / 2, height * .405 - h * .59, w, h);
  ctx.filter = 'none';
  const shade = ctx.createLinearGradient(0, 0, 0, height);
  shade.addColorStop(0, '#080a26d9');
  shade.addColorStop(.4, '#080a2600');
  shade.addColorStop(1, '#080a26');
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, width, height);
  return backdrop;
}

function overlay(scene, clip) {
  const { ctx, w, h } = scene;
  ctx.save();
  ctx.fillStyle = '#fff';
  ctx.font = 'italic 900 38px Arial, sans-serif';
  ctx.fillText('RIFT RUNNER', 40, 70);
  ctx.font = 'bold 23px monospace';
  ctx.fillStyle = '#56f1ff';
  ctx.fillText(clip.track.name.toUpperCase() + ' / ' + clip.track.bpm + ' BPM', 40, 108);
  ctx.textAlign = 'right';
  ctx.font = 'bold 38px monospace';
  ctx.fillStyle = '#ffda47';
  ctx.fillText(String(clip.score).padStart(6, '0'), w - 40, 70);
  ctx.fillRect(0, h - 7, w * (clip.beat - clip.start) / (clip.end - clip.start), 7);
  ctx.restore();
}

export function playFilm(flight, index, music, sound, demo, skyway) {
  const cinema = $('cinema'), canvas = $('film'), save = $('save');
  const portrait = innerHeight > innerWidth;
  const sky = skyway ? null : portrait ? scenery(720,1280) : scenery(1280,720);
  const scene = new Scene(canvas, $('ship'), sky);
  if (skyway) scene.resize(portrait ? 720 : 1280,portrait ? 1280 : 720,1);
  $('filmTitle').textContent = (demo ? 'Demo · ' : 'Highlights · ') + flight.track.name;
  cinema.showModal();

  let frame, recording, url;
  function stop() {
    cancelAnimationFrame(frame);
    recording?.stop();
    recording = null;
    music.stop();
  }

  function start() {
    stop();
    scene.reset();
    skyway?.reset();
    const clip = new Highlight(flight);
    scene.position = clip.lane;
    music.setEnabled(sound);
    music.update(clip.start, index);
    $('again').hidden = true;
    $('status').hidden = false;
    $('status').textContent = 'Playing…';
    let completed = false;
    if (!url) {
      try {
        recording = capture(canvas, music, blob => {
          if (!cinema.open || $('again').onclick !== start) return;
          if (!completed) {
            recording = null;
            return;
          }
          if (!blob) {
            $('status').textContent = 'Video unavailable';
            return;
          }
          url = URL.createObjectURL(blob);
          save.href = url;
          save.download = 'rift-runner-' + flight.track.bpm + (blob.type.includes('mp4') ? '.mp4' : '.webm');
          save.hidden = false;
          $('status').hidden = true;
        });
      } catch {
        // Replay is still available in browsers without a video encoder.
        recording = null;
      }
    }
    // Keep the audio clock monotonic. The first animation timestamp may
    // predate the click. Going backwards would detach the recorded bus.
    let origin, previous;
    function render(now) {
      origin ??= now;
      previous ??= now;
      const elapsed = (now - origin) / 1000;
      const beat = Math.min(clip.end - .001, clip.start + elapsed * clip.track.bpm / 60);
      const events = clip.advance(beat);
      music.update(beat, index);
      for (const event of events) {
        if (event.points) music.cue(event.lane, event.streak, event.sustained);
        else music.miss();
        if (event.pulse && !event.sustained) music.pulse(true);
        if (event.jackpot) music.jackpot();
        if (event.repaired) music.restore();
      }
      const dt = (now-previous)/1000;
      if (skyway) {
        skyway.draw(index,elapsed,dt,clip,scene.w,scene.h,true);
        scene.ctx.drawImage(skyway.gl.canvas,0,0);
      } else scene.draw(elapsed,dt,clip,events);
      overlay(scene, clip);
      recording?.frame(elapsed);
      previous = now;
      if (beat < clip.end - .001) {
        frame = requestAnimationFrame(render);
      } else {
        completed = true;
        $('again').hidden = false;
        $('status').textContent = recording ? 'Finishing video…' : 'Replay complete';
        $('status').hidden = Boolean(url);
        stop();
      }
    }
    frame = requestAnimationFrame(render);
  }

  $('close').onclick = () => cinema.close();
  $('again').onclick = start;
  cinema.onclose = () => {
    stop();
    if (url) URL.revokeObjectURL(url);
    save.removeAttribute('href');
    save.hidden = true;
  };
  start();
}
