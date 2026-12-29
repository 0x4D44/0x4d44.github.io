// Wave 55 (owner ruling 2026-12-29: the Balmoral's clock stage lowered): the built height (m over the street) of the tower's stonework that
// stood at `h` before, so the older night probes sample the same stone. The inverse of balmoralNightHeightW55 on the tower.
import {BALMORAL_W55} from '../src/waverley-balmoral-w55.ts';
export function loweredW55(h:number):number{
 const at=(y:number)=>{const t=Math.max(0,Math.min(1,(y-33)/3.6));return y+BALMORAL_W55.drop*t*t*(3-2*t);};
 let lo=h-2,hi=h;for(let i=0;i<50;i++){const m=(lo+hi)/2;if(at(m)<h)lo=m;else hi=m;}return hi;
}
