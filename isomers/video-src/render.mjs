// Run from the repository root. Pass seconds to inspect individual frames.
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {mkdtempSync, readFileSync, writeFileSync} from 'node:fs';
import {resolve} from 'node:path';

const shots = process.argv.slice(2).map(Number);
const fps = 30;
const chrome = spawn(process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  ['--headless', '--no-first-run', '--disable-background-networking', '--remote-debugging-pipe',
    '--user-data-dir=' + mkdtempSync(resolve('.scratch/chrome-')), 'about:blank'],
  {stdio:['ignore','ignore','ignore','pipe','pipe']});

let sequence = 0, sessionId, pending = '', reply;
chrome.stdio[4].setEncoding('utf8').on('data', chunk => {
  pending += chunk;
  let i;
  while ((i = pending.indexOf('\0')) !== -1) {
    const msg = JSON.parse(pending.slice(0, i));
    pending = pending.slice(i + 1);
    if (msg.id === sequence) reply(msg);
  }
});
async function call(method, params = {}) {
  const packet = JSON.stringify({id:++sequence, method, params, sessionId});
  const response = new Promise(resolve => { reply = resolve; });
  chrome.stdio[3].write(packet + '\0');
  const msg = await response;
  if (msg.error) throw Error(msg.error.message);
  return msg.result;
}
async function run(expression) {
  const {result, exceptionDetails} = await call('Runtime.evaluate', {expression,returnByValue:true});
  if (exceptionDetails) throw Error(exceptionDetails.exception?.description || exceptionDetails.text);
  return result.value;
}

try {
  const {targetInfos} = await call('Target.getTargets');
  const {targetId} = targetInfos.find(t => t.type === 'page') || await call('Target.createTarget',{url:'about:blank'});
  ({sessionId} = await call('Target.attachToTarget', {targetId, flatten:true}));
  const src = ['studio.js','film.js'].map(path=>readFileSync(new URL(path,import.meta.url),'utf8')).join('\n');
  await run(src + '\nvoid 0');
  async function paint(t) {
    const jpeg = await run('frame(' + t + '); canvas.toDataURL("image/jpeg",0.97).split(",")[1]');
    return Buffer.from(jpeg, 'base64');
  }
  if (shots.length) {
    for (const t of shots) writeFileSync('.scratch/shot-' + t + '.jpg', await paint(t));
  } else {
    const enc = spawn('nice', ['-n','19','ffmpeg','-y','-v','error','-f','image2pipe','-framerate',String(fps),
      '-c:v','mjpeg','-i','-','-vf','scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p',
      '-colorspace','bt709','-color_trc','bt709','-color_primaries','bt709',
      '-c:v','libx264','-preset','fast','-crf','17','-g','60','-threads','6','.scratch/picture.mp4'],
      {stdio:['pipe','inherit','inherit']});
    const done = once(enc,'close');
    for (let i=0; i<96*fps; i++) {
      if (!enc.stdin.write(await paint(i/fps))) await once(enc.stdin,'drain');
      if (i%(8*fps)===0) console.log('Rendered through', i/fps, 's');
    }
    enc.stdin.end();
    if ((await done)[0] !== 0) throw Error('Video encode failed');
  }
} finally {
  chrome.kill();
}
