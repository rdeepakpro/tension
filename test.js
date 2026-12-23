// Run: node --test
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {season} from './season.js';import {SPECIES,makePlant,init,step,rain} from './solver.js';
const W=JSON.parse(fs.readFileSync(new URL('./weather.json',import.meta.url))),none={mm:0,wd:0,lai:1,dt:0},go=(y,o={})=>season(W[y],{...none,...o});
test('season results match the feasibility study',()=>{assert.equal(go(2003).fail,217);assert.equal(go(2018).fail,218);const r=go(2007);assert.equal(r.fail,null);assert.ok(Math.abs(r.D[303].L-.256)<.01);});
test('every line of the guided opening is true of the 2003 run',()=>{const D=go(2003).D;assert.ok(D[147].g>.8);assert.ok(D[179].g<.1);assert.ok(D[195].t<.2);assert.ok(D[203].L>.5&&D[203].S>.5);assert.equal(go(2003).fail,217,'6 August');});
test('30 mm in 2003: too early fails, late July saves, after failure is too late',()=>{for(const d of [120,165,195,201])assert.notEqual(go(2003,{mm:30,wd:d}).fail,null,'day '+d);for(const d of [207,210,213])assert.equal(go(2003,{mm:30,wd:d}).fail,null,'day '+d);assert.equal(go(2003,{mm:30,wd:219}).fail,217);});
test('water is conserved at every step',()=>{const p=makePlant(SPECIES.beech),s=init(p),w=W[2003];let worst=0;for(let d=0;d<216;d++){s.leafOn=d>=115;rain(s,p,0);for(let i=d*24;i<d*24+24;i++)for(let k=0;k<2&&s.plcL<.99;k++){step(s,p,{T:w.T[i],RH:w.RH[i],u:w.u[i],sw:w.sw[i]},1800);worst=Math.max(worst,s.residual)}}assert.ok(worst<1e-9,'residual '+worst);});
