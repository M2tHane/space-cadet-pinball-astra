// Coordinates measured on the cabinet are projected once onto a flat, 760 × 1360 table.
// Physics and angular velocities are in table units and seconds.
const top = 78, height = 1002, depth = 1360;
const far = 0.684, near = 1.107;
export const R = 13;
export const STEP = 1 / 480;
export const clamp = (x, low, high) => Math.max(low, Math.min(high, x));
export const mix = (a, b, t) => a + (b - a) * t;

export function table(x, y) {
  const t = (y - top) / height;
  const s = mix(far, near, t);
  return {x: 380 + (x - 445) / s, y: depth * t * near / s};
}

export function project({x, y}) {
  const t = y * far / (depth * near - y * (near - far));
  const scale = mix(far, near, t);
  return {x: 445 + (x - 380) * scale, y: top + t * height, scale};
}

export const bumpers = [
  [245, 151, 25], [397, 287, 28], [495, 271, 28], [445, 354, 28],
  [120, 586, 22], [201, 603, 22], [143, 645, 24],
].map(([u, v, size], i) => {
  const center = table(u, v);
  const blue = i >= 4;
  // The satellite mushrooms have a wider lip over the contact skirt.
  const skirt = size - (blue ? 5 : 1);
  return {...center, u, v, size, r: skirt / project(center).scale, blue};
});

export const flippers = [1, -1].map(side => {
  const pivot = table(445 - side * 128, 1001);
  const tip = table(445 - side * 48, 1062);
  const dx = Math.abs(tip.x - pivot.x), dy = tip.y - pivot.y;
  return {...pivot, side, length: Math.hypot(dx, dy), rest: Math.atan2(dy, dx), up: -0.60};
});

export function batEnd(bat, angle) {
  return {x: bat.x + bat.side * bat.length * Math.cos(angle),
          y: bat.y + bat.length * Math.sin(angle)};
}

// Points are ordered along the actual contact edge of each target bank.
export const banks = [
  [[322,242], [384,215]], [[391,392], [469,410]],
  [[618,503], [622,585]], [[122,521], [226,541]],
];
export const targets = [];
export const lanes = [
  [402,206,19], [445,206,19], [488,206,19],
  [177,799,20], [224,801,17], [665,804,17], [719,805,17], [120,805,17],
].map(([u,v,r]) => ({...table(u,v), u,v,r:r / project(table(u,v)).scale}));

export const slingEdges = [[[253,754],[304,897]], [[637,754],[586,897]]];
export const guides = [
  [[133,835],[317,985]], [[709,877],[573,985]]
];
export const launchRail = [[802,981],[787,844],[769,708],[748,539],[727,394],
  [711,304],[694,254],[671,218],[639,188],[609,165],[568,145],[528,131],
  [484,123],[441,121],[397,125],[359,132],[332,144]];

export const walls = [];
function edge(a, b, radius, kind, id) {
  const p = table(...a), q = table(...b);
  const dx = q.x - p.x, dy = q.y - p.y;
  walls.push({...p, dx, dy, length2: dx*dx + dy*dy, radius, kind, id,
    left: Math.min(p.x,q.x) - radius - R, right: Math.max(p.x,q.x) + radius + R,
    top: Math.min(p.y,q.y) - radius - R, bottom: Math.max(p.y,q.y) + radius + R});
}

function rail(points, r = 3, kind = 'rail', id = 0) {
  for (let i = 1; i < points.length; i++) edge(points[i-1],points[i],r,kind,id);
}

// Inner face of the launch orbit, the rollover dividers and upper pockets.
rail([[177,390],[158,317],[165,280],[179,249],[203,215],[217,198],[190,167],
      [186,144],[199,123],[223,109],[248,106],[278,109],[301,120],[325,148],
      [368,135],[412,133],[445,132],[497,136],[539,151],[581,170],
      [620,202],[654,245],[664,297],[663,359],[636,424],[622,469],[636,565],
      [674,594],[683,605],[688,673]], 4);
rail([[309,207],[307,177],[325,148],[341,151],[380,170],[382,210]], 5);
rail([[311,183],[309,219],[319,237]], 4);
rail([[423,172],[423,206]], 5);
rail([[467,172],[467,206]], 5);
rail([[511,215],[511,175],[534,166],[572,185],[596,216],
      [613,251],[617,292],[607,332],[569,389],[581,404],[617,363],[652,374]], 6);
rail([[511,213],[533,223],[564,251],[581,274],[590,308],[585,335],[560,384],[580,405]], 5);
rail([[394,389],[396,361],[423,354]], 5);
rail([[465,356],[475,383],[469,406]], 5);

// The raised lavender arch bridges a return lane. The chute below is open.
rail([[209,281],[202,316],[210,347],[226,359],[321,404],[334,435]], 6);
rail([[210,283],[207,333],[219,358],[194,422],[181,471],[224,509],[226,540]], 5);
rail([[315,528],[331,503],[368,507],[345,458],[317,413]], 5);
// Join the two pod walls to the inlane posts. The dark exit below the
// satellites must have room for the whole ball between the rubber rails.
rail([[229,540],[223,642],[218,668],[197,705],[194,753]], 6);
rail([[163,368],[127,428],[108,509],[89,635],[95,668],[123,696],[138,742],[140,766]], 5);
rail([[124,699],[104,718],[89,749],[54,982],[61,995],[106,1012]], 4);
rail([[242,474],[226,492],[229,535]], 3);
rail([[620,500],[629,482],[668,426],[678,384]], 4);

// Return rails, side drains, and the two active faces of the kickers.
rail([[687,667],[707,662],[729,650],[775,994],[731,1014]], 5);
rail([[131,837],[140,766]], 6);
rail([[183,813],[194,753]], 7);
rail([[698,755],[709,877]], 7);
rail([[682,606],[656,595],[637,584],[624,594],[658,626],[674,625]], 5);
for (let i = 0; i < 2; i++) {
  const [a,b] = slingEdges[i];
  rail([a, b], 5, 'sling', i);
  rail([a,[i ? 655 : 235,859],b], 5);
  rail(guides[i], 3);
}
for (const [bank, [a,b]] of banks.entries()) {
  for (let lane = 0; lane < 3; lane++) {
    const along = t => [mix(a[0],b[0],t/3), mix(a[1],b[1],t/3)];
    const [u,v] = along(lane+0.5);
    edge(along(lane),along(lane+1),bank === 3 ? 4 : 8,'target',targets.length);
    targets.push({u,v,angle:Math.atan2(b[1]-a[1],b[0]-a[0]),bank, lane});
  }
}

// Smooth, arc-length-parametrized rails. A captive ball travels at its own speed.
export function pathThrough(points) {
  const p = points.map(pair => table(...pair));
  const path = [{...p[0], distance:0}];
  for (let i = 1; i < p.length; i++) {
    const a = p[Math.max(0,i-2)], b=p[i-1], c=p[i], d=p[Math.min(i+1,p.length-1)];
    for (let j=1; j<=10; j++) {
      const t=j/10, q=t*t, h=q*t;
      const axis = k => b[k] + (c[k]-b[k])*(3*q-2*h) +
        ((c[k]-a[k])*(h-2*q+t) + (d[k]-b[k])*(h-q))*0.5;
      const x=axis('x'), y=axis('y'), prev=path.at(-1);
      path.push({x,y,distance:prev.distance+Math.hypot(x-prev.x,y-prev.y)});
    }
  }
  return path;
}

export function onPath(path, distance) {
  let l=0, r=path.length-1;
  while (r-l>1) {
    const m = (l+r)>>1;
    if (path[m].distance < distance) l=m;
    else r=m;
  }
  const a=path[l], b=path[r];
  const t=clamp((distance-a.distance)/(b.distance-a.distance),0,1);
  return {x:mix(a.x,b.x,t), y:mix(a.y,b.y,t)};
}
