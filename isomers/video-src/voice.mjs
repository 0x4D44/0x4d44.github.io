// Piper with hand-scored phonemes. Pass zero-based cue numbers to redo selected lines.
import {readFileSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const work=resolve('.scratch/glados');
// Use the ONNX Web runtime already bundled in this repo. The vendor file
// stays untouched. Only the temporary copy exposes the embedded session API.
const bundle=readFileSync('opus-verdict/vendor/transformers.min.js','utf8');
const moduleId=bundle.match(/"(\.\/node_modules\/onnxruntime-web\/dist\/ort\.bundle.min.mjs\?\w+)"\),i=n\(/)?.[1];
if(!moduleId) throw Error('ONNX module not found in the bundled Transformers build');
writeFileSync(work+'/ort.mjs',bundle+'\nexport default s("'+moduleId+'");');
const {default:ort}=await import(pathToFileURL(work+'/ort.mjs'));
const tokens=Object.fromEntries(readFileSync(work+'/tokens.txt','utf8').trimEnd().split('\n').map(row => {
  const space=row.lastIndexOf(' ');
  return [row.slice(0,space), Number(row.slice(space+1))];
}));
const ipa=readFileSync(new URL('phonemes.txt',import.meta.url),'utf8').trim().split('\n');
const run=process.argv.slice(2).map(Number);
ort.env.wasm.numThreads=1;
ort.env.wasm.wasmPaths=pathToFileURL(resolve('opus-verdict/vendor')+'/').href;
ort.env.wasm.wasmBinary=readFileSync('opus-verdict/vendor/ort-wasm-simd-threaded.jsep.wasm');
const session=await ort.InferenceSession.create(readFileSync(work+'/en_US-glados.onnx'), {executionProviders:['wasm']});
for (const i of (run.length?run:ipa.keys())) {
  const ids=[tokens['^'],tokens._,...Array.from(ipa[i]).flatMap(c=>[tokens[c],tokens._]),tokens.$];
  if(ids.includes(undefined))throw Error('Unknown token in '+i);
  const data={input:new ort.Tensor('int64',BigInt64Array.from(ids,BigInt),[1,ids.length]),
    input_lengths:new ort.Tensor('int64',BigInt64Array.of(BigInt(ids.length)),[1]),
    scales:new ort.Tensor('float32',Float32Array.of(.667,.90,.8),[3])};
  const {output:{data:samples}}=await session.run(data);
  const a=samples.findIndex(x=>Math.abs(x)>.01), b=samples.findLastIndex(x=>Math.abs(x)>.01);
  if(a<0) throw Error('Empty narration '+i);
  const clip=samples.slice(Math.max(a-300,0),b+700);
  writeFileSync(work+'/'+String(i).padStart(2,'0')+'.f32',clip);
  console.log(i, 'seconds at 1.15x', (clip.length/22050/1.15).toFixed(3));
}
await session.release();
