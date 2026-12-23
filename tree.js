// Draws the beech. Shape: space colonisation (Runions et al. 2007), written from the published idea.
// Everything that changes over the season is set from the drought model through `set()`.
/* global THREE */
export function makeTree(canvas, small) {
  let sd = 20180807; const R = () => { sd = (sd + 0x6D2B79F5) | 0; let t = Math.imul(sd ^ sd >>> 15, 1 | sd); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  function grow(nodes, pts, reach, kill, len, pull) { // nodes: {p, parent}
    const near = pts.map(() => [-1, 1e9]); let from = 0;
    for (let it = 0; it < 130; it++) {
      for (let j = from; j < nodes.length; j++) for (let i = 0; i < pts.length; i++) if (near[i]) { const d = pts[i].distanceToSquared(nodes[j].p); if (d < near[i][1]) near[i] = [j, d]; }
      from = nodes.length; const dir = new Map();
      for (let i = 0; i < pts.length; i++) { const n = near[i]; if (!n) continue; if (n[1] < kill * kill) { near[i] = null; continue; } if (n[1] > reach * reach) continue;
        const v = pts[i].clone().sub(nodes[n[0]].p).normalize(); dir.has(n[0]) ? dir.get(n[0]).add(v) : dir.set(n[0], v); }
      if (!dir.size) break;
      for (const [j, v] of dir) { v.normalize().add(V((R() - .5) * .35, pull + (R() - .5) * .35, (R() - .5) * .35)).normalize(); if ((nodes[j].kids = (nodes[j].kids || 0) + 1) > 4) continue; nodes.push({ p: nodes[j].p.clone().addScaledVector(v, len), parent: j }); }
    } return nodes; }
  function finish(nodes, tip, sign) { // thickness from the twigs down, distance along the path from the base
    for (const n of nodes) { n.c = []; n.a = 0; } nodes.forEach((n, i) => n.parent >= 0 && nodes[n.parent].c.push(i));
    for (let i = nodes.length - 1; i >= 0; i--) { const n = nodes[i]; n.r = n.c.length ? Math.pow(n.a, 1 / 2.25) : tip; if (n.parent >= 0) nodes[n.parent].a += Math.pow(n.r, 2.25); }
    const old = nodes.map(n => n.p.clone()); nodes.forEach((n, i) => { if (n.parent >= 0 && n.c.length) n.p.multiplyScalar(2).add(old[n.parent]).add(old[n.c[0]]).multiplyScalar(.25); });
    nodes.forEach(n => n.s = n.parent < 0 ? 0 : nodes[n.parent].s + sign * n.p.distanceTo(nodes[n.parent].p)); return nodes; }

  const N = small ? 1300 : 2300, crownPts = [], rootPts = [];
  while (crownPts.length < N) { const x = R() * 2 - 1, y = R() * 2 - 1, z = R() * 2 - 1, q = x * x + y * y + z * z; if (q > 1 || q < R() * .75) continue; const p = V(x * 4.35, 4.55 + y * 2.95, z * 4.35); if (p.y > 1.95 + .2 * Math.hypot(p.x, p.z)) crownPts.push(p); }
  while (rootPts.length < N * .45) { const a = R() * 6.283, r = .5 + 3.6 * Math.sqrt(R()); rootPts.push(V(Math.cos(a) * r, -.25 - Math.pow(R(), 1.5) * 2 * (1.15 - r / 5), Math.sin(a) * r)); }
  const crown = [{ p: V(0, -.12, 0), parent: -1 }]; for (let y = 0, i = 0; y < 1.75; y += .17, i++) crown.push({ p: V(Math.sin(y * 1.5) * .07, y + .05, Math.cos(y * 1.8) * .05 - .05), parent: i });
  finish(grow(crown, crownPts, 1.75, .27, .17, .08), .0098, 1);
  const root = [{ p: V(0, .1, 0), parent: -1 }]; for (let k = 0; k < 9; k++) { const a = k / 9 * 6.283 + R() * .4; let j = 0; for (let i = 1; i < 7; i++) { root.push({ p: V(Math.cos(a + i * .05) * i * .16, .08 - i * i * .012 - i * .02, Math.sin(a + i * .05) * i * .16), parent: j }); j = root.length - 1; } }
  finish(grow(root, rootPts, 1.6, .28, .16, -.02), .0075, -1);

  const pos = [], nor = [], info = [], idx = []; let bid = 0;
  function tubes(nodes, flare) { const go = [[0, -1]];
    while (go.length) { let [i, par] = go.pop(); const path = par >= 0 ? [par] : [];
      while (i !== undefined) { path.push(i); const c = nodes[i].c.slice().sort((a, b) => nodes[b].r - nodes[a].r); c.slice(1).forEach(k => go.push([k, i])); i = c[0]; }
      if (path.length < 2) continue; const id = ++bid, r1 = nodes[path[Math.min(1, path.length - 1)]].r, sides = r1 > .1 ? 22 : r1 > .035 ? 9 : 4; let u = V(1, 0, .01), base = pos.length / 3;
      path.forEach((k, j) => { const n = nodes[k], t = nodes[path[Math.min(j + 1, path.length - 1)]].p.clone().sub(nodes[path[Math.max(j - 1, 0)]].p).normalize(); u = u.clone().addScaledVector(t, -u.dot(t)).normalize(); const w = t.clone().cross(u);
        let r = Math.min(n.r, j === 0 ? r1 : 9); if (flare) r *= 1 + 1.1 * Math.exp(-Math.max(0, n.p.y) * 2.6) * (n.p.y < 2 ? 1 : 0);
        for (let q = 0; q <= sides; q++) { const a = q / sides * 6.2832, d = u.clone().multiplyScalar(Math.cos(a)).addScaledVector(w, Math.sin(a)); pos.push(n.p.x + d.x * r, n.p.y + d.y * r, n.p.z + d.z * r); nor.push(d.x, d.y, d.z); info.push(q / sides, n.s, id, Math.max(3, Math.round(r1 * 120)));
          if (j && q < sides) { const A = base + (j - 1) * (sides + 1) + q, B = A + sides + 1; idx.push(A, B, A + 1, B, B + 1, A + 1); } } }); } }
  tubes(crown, true); tubes(root, false);
  const wood = new THREE.BufferGeometry(); wood.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); wood.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); wood.setAttribute('info', new THREE.Float32BufferAttribute(info, 4)); wood.setIndex(idx);

  const U = { t: { value: 0 }, flow: { value: 0 }, L: { value: 0 }, S: { value: 0 }, E: { value: 1 }, lai: { value: 1 }, out: { value: 1 }, w: { value: V(1, 1, 1) }, px: { value: 1 } };
  const hash = 'float H(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}';
  const light = 'const vec3 K=vec3(-.45,.72,.53);';
  const woodM = new THREE.ShaderMaterial({ uniforms: U, vertexShader: 'attribute vec4 info;varying vec4 I;varying vec3 n,v;varying float y;void main(){I=info;y=position.y;vec4 m=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-m.xyz;gl_Position=projectionMatrix*m;}',
    fragmentShader: `uniform float flow,L,S,E;varying vec4 I;varying vec3 n,v;varying float y;${hash}${light}void main(){vec3 N=normalize(n);float d=max(0.,dot(N,normalize(K))),rim=pow(1.-max(0.,dot(N,normalize(v))),2.5);
      vec3 c=vec3(.30,.31,.29)*(.10+.75*d)+vec3(.28,.36,.40)*rim*.35;float id=floor(I.z+.5),a=I.x*I.w,k=floor(a),h=H(vec2(k+1.,id*.37+2.)),loss=mix(S,L,smoothstep(1.1,2.8,I.y)),live=step(loss*.985+.004,h);
      float line=1.-smoothstep(.10,.34,abs(fract(a)-.5)),p=fract(I.y*.55-flow+h*9.),pulse=smoothstep(.55,.98,p)*(1.-smoothstep(.98,1.,p));
      c+=live*line*(vec3(.16,.30,.36)*.5+vec3(.62,.90,1.)*pulse*.95*E);c+=(1.-live)*line*vec3(.20,.07,.02)*.55;c*=y<0.?.8:1.;gl_FragColor=vec4(c,1.);}` });

  // leaves: a folded beech leaf, repeated along the twigs
  const twigs = crown.filter(n => n.r < .021 && n.p.y > 1.75), NL = small ? 17000 : 36000, g = new THREE.InstancedBufferGeometry();
  const w = [0, .30, .44, .36, .16, 0], lv = [], li = []; w.forEach((x, i) => { const y = i / 5; lv.push(-x, y, x * .35, 0, y, 0, x, y, x * .35); if (i) { const a = (i - 1) * 3; li.push(a, a + 1, a + 3, a + 1, a + 4, a + 3, a + 1, a + 2, a + 4, a + 2, a + 5, a + 4); } });
  g.setAttribute('position', new THREE.Float32BufferAttribute(lv, 3)); g.setIndex(li); const o = [], ax = [], rn = [];
  for (let i = 0; i < NL; i++) { const n = twigs[Math.floor(R() * twigs.length)], q = nodesDir(crown, n), out = V(n.p.x, (n.p.y - 3.7) * .7, n.p.z).normalize();
    const p = n.p.clone().addScaledVector(q, -R() * .17).add(V(R() - .5, R() - .5, R() - .5).multiplyScalar(.2)), d = q.clone().multiplyScalar(.5).add(out.multiplyScalar(.45)).add(V(R() - .5, R() - .62, R() - .5).multiplyScalar(1.5)).normalize(); o.push(p.x, p.y, p.z); ax.push(d.x, d.y, d.z); rn.push(R(), R(), R(), R()); }
  function nodesDir(ns, n) { return n.parent < 0 ? V(0, 1, 0) : n.p.clone().sub(ns[n.parent].p).normalize(); }
  g.setAttribute('o', new THREE.InstancedBufferAttribute(new Float32Array(o), 3)); g.setAttribute('ax', new THREE.InstancedBufferAttribute(new Float32Array(ax), 3)); g.setAttribute('rn', new THREE.InstancedBufferAttribute(new Float32Array(rn), 4)); g.instanceCount = NL;
  const leafM = new THREE.ShaderMaterial({ uniforms: U, side: THREE.DoubleSide, vertexShader: `uniform float L,lai,out_,t;attribute vec3 o,ax;attribute vec4 rn;varying vec3 n;varying vec2 q;varying float dead,sh,tone;
      void main(){dead=smoothstep(rn.x-.02,rn.x+.03,L*1.03-.005);vec3 A=normalize(mix(ax,vec3(ax.x*.35,-1.,ax.z*.35),dead*.75)),s=normalize(cross(A,normalize(vec3(rn.y-.5,1.2,rn.z-.5)))),u=cross(s,A);
      float z=(.115+.07*rn.w)*step(rn.y,lai)*out_*(1.-.28*dead);vec3 p=position;p.z+=p.x*p.x*dead*1.8;p.x*=1.-.35*dead;float sw=sin(t*1.1+o.x*1.7+o.y+rn.z*6.)*.012*(1.+p.y);
      vec3 P=o+(s*p.x*.95+A*p.y+u*p.z)*z+vec3(sw,sw*.4,0.);n=normalMatrix*normalize(u-s*sign(position.x)*.35);q=vec2(position.x,position.y);tone=rn.w;vec3 c=o-vec3(0.,4.1,0.);sh=smoothstep(.35,1.05,length(c/vec3(4.35,3.4,4.35)));gl_Position=projectionMatrix*modelViewMatrix*vec4(P,1.);}`.replace(/out_/g, 'outs'),
    fragmentShader: `varying vec3 n;varying vec2 q;varying float dead,sh,tone;${light}void main(){vec3 N=normalize(n);float d=dot(N,normalize(K)),f=max(0.,d),b=max(0.,-d);vec3 g=mix(vec3(.13,.44,.11),vec3(.45,.78,.20),tone),br=mix(vec3(.34,.17,.07),vec3(.55,.33,.14),tone),c=mix(g,br,dead);
      float vein=1.-smoothstep(.0,.035,abs(q.x));vec3 r=c*(.20+.95*f)+c*vec3(1.25,1.2,.5)*b*.62;r+=vein*c*.28;r*=mix(.30,1.2,sh);gl_FragColor=vec4(r,1.);}` });
  U.outs = U.out;

  // water in the soil, and vapour leaving the leaves
  function points(n, f, vs, fs) { const p = [], r = []; for (let i = 0; i < n; i++) { const [a, b] = f(); p.push(...a); r.push(...b); } const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); b.setAttribute('rn', new THREE.Float32BufferAttribute(r, 4));
    const m = new THREE.Points(b, new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: 'uniform float t,E,px,outs;uniform vec3 w;attribute vec4 rn;varying float a;' + vs, fragmentShader: 'varying float a;void main(){float d=length(gl_PointCoord-.5);if(d>.5||a<.01)discard;gl_FragColor=vec4(' + fs + ',a*smoothstep(.5,.1,d));}' })); m.frustumCulled = false; return m; }
  const soil = points(small ? 5000 : 9000, () => { const a = R() * 6.283, r = 4.3 * Math.sqrt(R()), d = R(); return [[Math.cos(a) * r, -.12 - d * 2.05, Math.sin(a) * r], [R(), d, R(), r / 4.3]]; },
    'void main(){float k=rn.y<.2?w.x:rn.y<.5?w.y:w.z;a=(1.-smoothstep(k-.04,k+.02,rn.x))*(1.-rn.w*rn.w*.85)*.62;vec4 m=modelViewMatrix*vec4(position+vec3(0.,sin(t*.5+rn.z*6.)*.02,0.),1.);gl_Position=projectionMatrix*m;gl_PointSize=px*(.026+.022*rn.z)/-m.z;}', 'vec3(.34,.66,.86)');
  const mist = points(small ? 900 : 1800, () => { const n = twigs[Math.floor(R() * twigs.length)].p; return [[n.x, n.y, n.z], [R(), R(), R(), R()]]; },
    'void main(){float k=fract(t*.05*(.6+rn.y)+rn.x);vec3 p=position*vec3(1.+k*.12,1.,1.+k*.12)+vec3(sin(t*.4+rn.z*6.)*.12,k*1.7,0.);a=step(rn.w,E)*outs*sin(k*3.1416)*.34;vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=px*.03/-m.z;}', 'vec3(.8,.93,1.)');

  const gl = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); gl.setClearColor(0x000000, 1);
  let Y = 2.72, Zm = 1, ty = 2.72, tz = 1, D0 = 20; const place = () => { cam.position.set(0, Y + .58 * Zm, D0 * Zm); cam.lookAt(0, Y, 0); };
  const scene = new THREE.Scene(), spin = new THREE.Group(), cam = new THREE.PerspectiveCamera(24, 1, .1, 100), leaves = new THREE.Mesh(g, leafM); leaves.frustumCulled = false; spin.add(new THREE.Mesh(wood, woodM), leaves, soil, mist); scene.add(spin);
  return { nodes: crown.length + root.length,
    size() { const W = canvas.clientWidth, H = canvas.clientHeight, q = Math.min(devicePixelRatio || 1, small ? 2 : 1.6); if (!W || !H) return; gl.setPixelRatio(q); gl.setSize(W, H, false); cam.aspect = W / H; const k = Math.tan(12 * Math.PI / 180), D = Math.max(9.9 / 2 / k, 9.4 / 2 / k / cam.aspect) + 2.2; D0 = D; place(); cam.updateProjectionMatrix(); U.px.value = H * q / (2 * k); },
    set(s) { U.L.value = s.L; U.S.value = s.S; U.E.value = s.E; U.lai.value = s.lai; U.out.value = s.out; U.w.value.set(...s.w); },
    look(y, zoom, now) { ty = y; tz = zoom; if (now) { Y = y; Zm = zoom; } }, // camera height and closeness, eased in draw()
    draw(t, flow, turn, d = 16) { const k = 1 - Math.exp(-d / 650); Y += (ty - Y) * k; Zm += (tz - Zm) * k; place(); U.t.value = t; U.flow.value = flow; spin.rotation.y = turn; gl.render(scene, cam); } };
}
