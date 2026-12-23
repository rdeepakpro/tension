// Runs one tree through one season of hourly weather and records each day.
import {SPECIES,makePlant,init,step,rain} from './solver.js';
export const LAST=303;
export function season(w,o,t=SPECIES.beech){const p=makePlant({...t,LAI:t.LAI*o.lai}),s=init(p),D=[];let fail=null,m={};
 for(let d=0;d<=LAST;d++){if(fail===null){s.leafOn=d>=t.on&&d<t.off;let R=0;for(let h=0;h<24;h++)R+=w.r[d*24+h];rain(s,p,R+(d===o.wd?o.mm:0));let ls=0,st=0,E=0;
  for(let h=0;h<24&&fail===null;h++){const i=d*24+h;m={T:w.T[i]+o.dt,RH:w.RH[i],u:w.u[i],sw:w.sw[i]};for(let k=0;k<2;k++){step(s,p,m,1800);ls=Math.min(ls,s.Ls);st=Math.min(st,s.S);E+=s.E;if(s.plcL>=.99){fail=d;break}}}
  D.push({L:s.plcL,S:s.plcS,st:Math.max(st,-9),E,g:s.leafOn?1/(1+Math.exp(-p.slopeGs/25*(ls-p.gs50))):0,w:s.w.map((x,i)=>x/p.tawL[i]),t:s.w.reduce((a,x)=>a+x)/p.TAW,r:R})}
  else{const q=D[D.length-1];D.push({...q,L:1,E:0,g:0,dead:1,r:[...Array(24)].reduce((a,_,h)=>a+w.r[d*24+h],0)})}}
 return{D,fail}}
