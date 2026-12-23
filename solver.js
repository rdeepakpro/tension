// Minimal drought solver written from the equations in Ruffault et al. 2022 (GMD 15:5593, CC BY 4.0).
// Not derived from the SurEau source code. Potentials MPa, fluxes mmol per m2 leaf per s.
const esat = T => 0.6108 * Math.exp(17.27 * T / (T + 237.3));            // kPa
export const SPECIES = { // paper Table 4
  beech:   { LAI:5, eps:10, pi0:-1.9, gs50:-1.8,  slopeGs:130, gcuti:4, Q10a:1.2, Q10b:4.8, Tph:39,   P50:-3.15, slope:40, Kplant:1,    KSSym:.26, gsmax:200, VS:33, beta:.98, TAW:160, on:115, off:290 },
  holmOak: { LAI:3, eps:10, pi0:-2.1, gs50:-2.8,  slopeGs:44,  gcuti:3, Q10a:1.2, Q10b:4.8, Tph:37.5, P50:-7,    slope:30, Kplant:.62,  KSSym:.26, gsmax:200, VS:20, beta:.97, TAW:160, on:0, off:367 },
};
// Values the paper names but does not tabulate: assumptions, listed in REPORT.md
// Loam, Carsel & Parrish 1988 class averages: alpha .036/cm, n 1.56, Ksat 25 cm/day, converted to MPa and mmol
const SOIL = { n:1.56, alpha:367, ksat:16400, z:[0,.2,.5,1], r:2e-4 };
export function makePlant(p) {
  const q = { ...p };
  if (q.Kplant) { const R = 1 / q.Kplant; q.KRS ??= 1/(R*.47); q.KSL ??= 1/(R*.18); q.KLSym ??= 1/(R*.35); }
  q.QLS ??= 4160; q.QLA ??= 1400;
  q.QSS ??= q.VS * 55500 * .2 / q.LAI; q.QSA ??= q.VS * 55500 * .4 / q.LAI;
  q.z ??= SOIL.z; q.gsmin ??= 5; q.cSym ??= 1; q.cApo ??= 1;
  const w = [0,1,2].map(i => q.beta ** (q.z[i]*100) - q.beta ** (q.z[i+1]*100)), s = w[0]+w[1]+w[2];
  q.rf = w.map(x => x / s);
  q.tawL = [0,1,2].map(i => q.TAW * (q.z[i+1]-q.z[i]) / q.z[3]);         // mm per layer
  return q;
}
const plc = (psi, p) => 1 / (1 + Math.exp(p.slope / 25 * (psi - p.P50)));
function cSym(psi, Q, p) {
  const tlp = 1 / (1/p.eps + 1/p.pi0), po = -p.pi0; let d;
  if (psi < tlp) d = po / (psi*psi);
  else { const b = p.pi0 + p.eps + psi - 0, e = p.eps;   // solves psi = pi0/R - eps(1-R)
    const c = psi + e, R = (c + Math.sqrt(c*c + 4*e*po)) / (2*e); d = 1 / (po/(R*R) + e); }
  return Q * d;
}
const m = 1 - 1/SOIL.n;
const psiSoil = R => R >= 1 ? 0 : -Math.max(0, Math.pow(1/Math.pow(Math.max(R,1e-4), 1/m) - 1, 1/SOIL.n)) / SOIL.alpha;
const FC = Math.pow(1+Math.pow(.033*SOIL.alpha, SOIL.n), -m);  // relative water content at field capacity, -0.033 MPa
export function init(p) { return { L:0, S:0, Ls:0, Ss:0, mL:0, mS:0, w:p.tawL.slice(), plcL:0, plcS:0, E:0, out:0, in:0, leafOn:true }; }
export function step(s, p, met, dt) {
  const { T, RH, u, sw } = met, ea = esat(T)*RH/100, gH = .189*Math.sqrt(Math.max(u,.3)*.5/.05)*1000*.6;
  const gb = gH, gcr = 150*Math.pow(Math.max(u,.3), .6), par = sw*2.05;
  const Rabs = .8*sw*(1-Math.exp(-.5*p.LAI))/p.LAI;
  const Tl = met.TlFix ?? Math.min(T+8, T + (Rabs - 44*s.E) / (2*29.3*gH/1000)), D = Math.max(0, esat(Tl)-ea)/101.3;
  const gc = p.gcuti * (Tl<=p.Tph ? p.Q10a**((Tl-20)/10) : p.Q10a**((p.Tph-20)/10)*p.Q10b**((Tl-p.Tph)/10));
  const fl = 1-Math.exp(-.006*par), ft = Math.max(0, 1/(1+((Tl-25)/17)**2));
  const g0 = p.gsmin + (p.gsmax-p.gsmin)*fl*ft;
  const Ef = psi => { if (!s.leafOn) return 0; const gam = 1-1/(1+Math.exp(p.slopeGs/25*(psi-p.gs50))); return D/(1/(g0*gam+gc)+1/gb+1/gcr); };
  // conductances
  const kL = p.KSL*(1-s.plcL)+1e-9, f = 1-s.plcS, ks=[0,0,0], ps=[0,0,0];
  for (let i=0;i<3;i++) { const R = Math.max(1e-4, FC*s.w[i]/p.tawL[i]); ps[i]=psiSoil(R);
    const La = p.LAI*p.rf[i]/(2*Math.PI*SOIL.r), Lv = La/((p.z[i+1]-p.z[i])*.4);
    const kr = 2*Math.PI*La/Math.log(1/(SOIL.r*Math.sqrt(Math.PI*Lv)))*SOIL.ksat*Math.sqrt(R)*(1-(1-R**(1/m))**m)**2/p.LAI;
    const kp = p.KRS*p.rf[i]*f; ks[i] = kp*kr/(kp+kr+1e-30); }
  const aLs = cSym(s.Ls,p.QLS,p)*p.cSym/dt, aSs = cSym(s.Ss,p.QSS,p)*p.cSym/dt, aL=1e-2/dt, aS=1e-2/dt;
  let kc, ksc, L, S, Ls, Ss; const sk = ks[0]+ks[1]+ks[2], sp = ks[0]*ps[0]+ks[1]*ps[1]+ks[2]*ps[2];
  const slope = P => p.slope/25*P*(1-P), pcL=plc(s.mL,p), pcS=plc(s.mS,p);
  const solve = E => { kc=0; ksc=0;       // linear solve for a given transpiration; returns leaf potential
    for (let it=0; it<6; it++) {          // cavitation switches on where a new minimum is reached
      const dLs = aLs+p.KLSym, bLs = aLs*s.Ls-E, dSs = aSs+p.KSSym, bSs = aSs*s.Ss;
      const A = aL+kL+p.KLSym-p.KLSym**2/dLs+kc, bA = aL*s.L+p.KLSym*bLs/dLs+kc*s.mL;
      const B = aS+kL+sk+p.KSSym-p.KSSym**2/dSs+ksc, bB = aS*s.S+sp+p.KSSym*bSs/dSs+ksc*s.mS;
      const det = A*B-kL*kL; L=(bA*B+kL*bB)/det; S=(A*bB+kL*bA)/det;
      Ls=(bLs+p.KLSym*L)/dLs; Ss=(bSs+p.KSSym*S)/dSs;
      const nk = L<s.mL ? p.cApo*p.QLA*slope(pcL)/dt : 0, ns = S<s.mS ? p.cApo*p.QSA*(1-(s.dead??0))*slope(pcS)/dt : 0;
      if (nk===kc && ns===ksc) break; kc=nk; ksc=ns; }
    return Ls; };
  // leaf pores respond to the potential they create: find the consistent pair (unique, since the residual is monotonic)
  let hi = solve(0), lo = solve(Ef(hi)), fh = solve(Ef(hi))-hi, fl2 = solve(Ef(lo))-lo, E;
  for (let k=0; k<40 && hi-lo>1e-5; k++) { let x = (lo*fh-hi*fl2)/(fh-fl2); if (k%3===2 || !(x>lo && x<hi)) x=(lo+hi)/2;
    const g = solve(Ef(x))-x; if (g>0) { lo=x; fl2=g; } else { hi=x; fh=g; } }
  E = Ef((lo+hi)/2); solve(E);
  let up=0; const mm = .018/1000*p.LAI*dt; // mmol/m2leaf/s -> mm
  for (let i=0;i<3;i++){ const q=ks[i]*(ps[i]-S); up+=q; s.w[i]=Math.max(0,s.w[i]-q*mm); }
  s.E = E; s.residual = Math.abs(up + aL*(s.L-L)+aS*(s.S-S)+aLs*(s.Ls-Ls)+aSs*(s.Ss-Ss)+kc*(s.mL-L)+ksc*(s.mS-S)-E);
  s.out += s.E*mm; const gs0 = met.soilEvap===false?0:30*Math.min(1,s.w[0]/p.tawL[0])*Math.max(0,esat(T)-ea)/101.3*(s.leafOn?.3:1);
  s.w[0]=Math.max(0,s.w[0]-gs0*.018/1000*dt);
  s.L=L;s.S=S;s.Ls=Ls;s.Ss=Ss; s.mL=Math.min(s.mL,L); s.mS=Math.min(s.mS,S); s.plcL=plc(s.mL,p); s.plcS=1-(1-(s.dead??0))*(1-plc(s.mS,p));
}
export function rain(s, p, mmDay) { let r=Math.max(0,mmDay-(s.leafOn?.2*p.LAI:0)); for(let i=0;i<3;i++){const a=Math.min(r,p.tawL[i]-s.w[i]);s.w[i]+=a;r-=a;} }
