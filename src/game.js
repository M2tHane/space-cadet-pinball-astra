import {
  R, STEP, clamp, mix, table, project, bumpers, flippers, batEnd, targets,
  lanes, walls, launchRail, pathThrough, onPath,
} from './table.js';

const gravity = 1570;
const readyText = 'Hit Mission\nTargets To\nSelect Mission';
const missions = ['Launch Prep', 'Recon Patrol', 'Space Rescue', 'First Contact'];
const speed = ball => Math.hypot(ball.vx, ball.vy);
const atSwitch = (b, p) => (b.x-p.x)**2 + (b.y-p.y)**2 < p.r*p.r;
const wormhole = {...table(263,268), r:24};
const leftRamp = {...table(275,541), r:35};
const rightRamp = {...table(614,415), r:32};

function newBall() {
  return {...table(...launchRail[0]), vx:0, vy:0};
}

export class Game {
  constructor(sound, demo = false, random = Math.random) {
    this.sound = sound;
    this.random = random;
    this.start(demo);
  }

  start(demo = this.demoMode) {
    this.time = 0;
    this.score = 0;
    this.ball = 1;
    this.demoMode = demo;
    this.bumperHits = this.flipperFlips = this.sfxCount = 0;
    this.rank = this.progress = this.combo = 0;
    this.multiplier = 1;
    this.mission = '';
    this.bats = flippers.map(bat => ({
      ...bat, angle:bat.rest, omega:0, down:false, manual:false, autoUntil:0, wait:0, reaction:0.034, aim:0.04,
    }));
    this.bumpTime = bumpers.map(() => -10);
    this.slingTime = [-10, -10];
    this.targetTime = targets.map(() => -10);
    this.downUntil = targets.map(() => 0);
    this.laneTime = lanes.map(() => -10);
    this.lights = lanes.map(() => false);
    this.rampMode = '';
    this.kickback = 1;
    this.lastBump = this.lastRail = this.lastNudge = this.lastRamp = -10;
    this.newServe();
    this.eventUntil = 0;
    this.announce('Player 1', 2.1);
    this.sfx('start');
  }

  newServe() {
    this.phase = 'ready';
    this.b = newBall();
    this.pull = 0;
    this.pulling = false;
    this.nextLaunch = this.time + 1.38;
    this.autoPower = mix(0.70, 1, this.random());
    this.saveUntil = 0;
    this.idle = 0;
    this.localTime = 0;
    this.anchor = {...this.b};
    this.route = null;
    this.trail = [];
    this.combo = 0;
  }

  sfx(name, arg = 0) {
    this.sfxCount++;
    this.sound(name, arg);
  }

  announce(text, duration = 1.25, priority = 0) {
    if (this.eventUntil > this.time && priority < this.priority) return;
    this.event = text;
    this.priority = priority;
    this.eventUntil = this.time + duration;
  }

  get eventText() {
    return this.time < this.eventUntil ? this.event : '';
  }

  get missionText() {
    if (this.phase === 'gameover') return 'Press F2\nTo Play Again';
    if (this.mission) return this.mission + '\nHits ' + this.progress + ' of 9\nBonus ' + this.multiplier + 'x';
    if (this.rank > 0) return 'Hit Mission\nTargets\nBonus ' + this.multiplier + 'x';
    return this.time < 1.2 ? '' : readyText;
  }

  getState() {
    const {x,y} = project(this.b);
    const next = project({x:this.b.x + this.b.vx * STEP, y:this.b.y + this.b.vy * STEP});
    const {score, ball, phase, demoMode, bumperHits, flipperFlips, sfxCount, missionText, eventText} = this;
    return {score, ball, phase, demoMode, ballPos:{x,y},
      ballVel:{x:(next.x-x)/STEP, y:(next.y-y)/STEP}, bumperHits, flipperFlips, sfxCount,
      missionText, eventText};
  }

  setDemo(on) {
    this.demoMode = on;
    for (const bat of this.bats) bat.autoUntil = 0;
    if (this.phase === 'ready') {
      this.nextLaunch = this.time + 0.9;
      if (!this.pulling) {
        this.pull = 0;
        this.b = newBall();
      }
    }
  }

  charge(pressed) {
    if (this.phase !== 'ready') return;
    if (!pressed && this.pulling) this.launch(this.pull);
    this.pulling = pressed;
  }

  launch(power = 0.9) {
    if (this.phase !== 'ready') return;
    this.phase = 'playing';
    this.pulling = false;
    this.saveUntil = this.time + 10;
    this.sfx('launch', power);
    this.shoot(power);
  }

  shoot(power) {
    this.pull = 0;
    // Energy determines which gap in the launch guide releases the ball.
    const lane = power < 0.34 ? 2 : power < 0.67 ? 1 : 0;
    const u = lanes[lane].u + (lane === 0 ? 4 : 0);
    const p = project(this.b);
    const feed = launchRail.slice(1, 12 - lane);
    this.ride([[p.x,p.y], ...feed, [u+26,125], [u+4,144], [u,170]],
      1270 + 850*power, (this.random() - 0.44)*55, 440 + 280*power, 'launch');
  }

  ride(points, velocity, vx, vy, name) {
    this.route = {path:pathThrough(points), distance:0, velocity, vx, vy, name};
  }

  followRail() {
    const route = this.route, b = this.b;
    const end = route.path.at(-1).distance;
    const t = route.distance / end;
    route.distance += route.velocity * STEP * (1 - t*t*0.44);
    const q = onPath(route.path,route.distance);
    b.vx = (q.x-b.x)/STEP;
    b.vy = (q.y-b.y)/STEP;
    b.x = q.x;
    b.y = q.y;
    if (route.distance >= end) {
      this.route = null;
      b.vx = route.vx;
      b.vy = route.vy;
      this.idle = this.localTime = 0;
      this.anchor = {...b};
    }
  }

  nudge(direction) {
    if (this.phase !== 'playing' || this.route || this.time-this.lastNudge < 0.32) return;
    this.lastNudge = this.time;
    this.nudgeDirection = direction;
    this.b.vx += 196 * direction;
    this.b.vy -= 128;
    this.sfx('nudge');
  }

  award(points, advance = true) {
    this.score += points * this.multiplier;
    if (!this.mission || !advance) return;
    this.progress++;
    if (this.progress === 9) {
      this.score += 25000 * this.multiplier;
      this.rank++;
      this.mission = '';
      this.progress = 0;
      this.multiplier = Math.min(this.multiplier + 1, 9);
      this.announce('Mission\nComplete', 2.4, 4);
      this.sfx('complete');
    }
  }

  drop(i) {
    const {bank} = targets[i];
    const base = bank*3;
    this.targetTime[i] = this.time;
    this.downUntil[i] = this.time+14;
    this.sfx('target', i%3);
    const enterMission = bank === 1 && !this.mission;
    this.award(750);
    if (enterMission) {
      this.mission = missions[this.rank % missions.length];
      this.announce('Mission\nStarted', 1.8, 3);
    }
    if (this.downUntil.slice(base,base+3).every(t => t > this.time)) {
      this.downUntil.fill(this.time+1.1,base,base+3);
      this.kickback = bank === 3 ? 0 : 1;
      this.award(5000, false);
      this.announce(['Weapons\nUpgraded','Target\nBonus!', 'Right\nKickback', 'Fuel Bonus!'][bank], 1.7, 2);
      this.sfx('upgrade');
    }
  }

  rollover(i) {
    this.laneTime[i] = this.time;
    this.lights[i] = true;
    this.award(250);
    this.sfx('lane', i%3);
    if (i < 3 && this.lights.slice(0,3).every(Boolean)) {
      this.lights.fill(false,0,3);
      this.announce('Weapons\nUpgraded', 1.9, 2);
      this.award(5000, false);
      this.sfx('upgrade');
    }
  }

  triggerOrbit(mode) {
    const p = project(this.b);
    this.lastRamp = this.time;
    this.rampMode = mode;
    if (mode === 'right') {
      this.ride([[p.x,p.y],[638,359],[648,308],[634,245],[589,195],
        [532,157],[486,151],[446,164],[445,189]], 1430, 14, 640, mode);
    } else if (mode === 'left') {
      this.ride([[p.x,p.y],[249,498],[223,455],[218,416],[258,415],
        [309,434],[345,464],[339,493],[304,511],[258,496],[231,449],
        [192,414],[170,358],[173,278],[210,218],[263,268]], 1250, 496, 637, mode);
    } else {
      this.ride([[p.x,p.y],[264,267],[235,226],[193,229],[173,319],
        [188,401],[260,413],[319,448],[347,504],[355,533]], 1230, 340, 580, mode);
    }
    this.award(7500);
    this.announce('Hyperspace!', 1.65, 3);
    this.sfx('ramp');
  }

  drain() {
    this.phase = 'drain';
    this.b.vx = this.b.vy = 0;
    this.saved = this.time < this.saveUntil;
    this.resumeAt = this.time + (this.saved ? 0.72 : 1.35);
    this.announce(this.saved ? 'Ball Saved' : 'Ball Lost', 1.5, 5);
    this.sfx(this.saved ? 'save' : 'drain');
  }

  nextBall() {
    if (this.saved) {
      this.newServe();
      this.phase = 'playing';
      this.shoot(0.25 + 0.7*this.random());
      this.sfx('launch',0.65);
    } else if (this.ball < 3) {
      this.ball++;
      this.kickback = 1;
      this.newServe();
      this.announce('Player 1', 1.35, 5);
    } else {
      this.phase = 'gameover';
      this.announce('Game Over', Infinity, 5);
      this.resumeAt = this.time + 3.1;
    }
  }

  aim(bat) {
    const b = this.b;
    if (bat.wait > this.time || b.y < bat.y-255 || b.y > bat.y+59 || b.vy < -60) return;
    // Estimate contact in the upcoming swing and allow some variation in shot depth.
    const dt = bat.reaction;
    const x = (b.x-bat.x + dt*b.vx)*bat.side;
    const y = b.y-bat.y + dt*b.vy + gravity*dt*dt/2;
    if (x >= 6 && x <= bat.length+20 && y > -21 - x*bat.aim && y < x*0.78 + 19) {
      bat.autoUntil = this.time + 0.115 + this.random()*0.075;
      bat.wait = bat.autoUntil + 0.104;
      bat.reaction = 0.026 + this.random()*0.018;
      bat.aim = this.random()*0.44-0.20;
    }
  }

  swing(bat) {
    if (this.demoMode && this.phase === 'playing' && !this.route) this.aim(bat);
    const down = bat.manual || this.time < bat.autoUntil;
    if (down !== bat.down) {
      bat.down = down;
      if (down) { this.flipperFlips++; bat.struck=false; }
      this.sfx(down ? 'flipUp' : 'flipDown', bat.side);
    }
    const before = bat.angle;
    bat.angle = down ? Math.max(bat.up,before-STEP*18) : Math.min(bat.rest,before+STEP*11);
    bat.omega = (bat.angle - before)/STEP;
  }

  // Resolve in the moving surface's frame. The contact speed on the flipper
  // is omega cross radius, so a tip strike is much stronger than a cradle.
  contact(x,y,r,e,ux = 0,uy = 0) {
    const b = this.b, dx=b.x-x, dy=b.y-y;
    const rr=R+r, d2=dx*dx+dy*dy;
    if (d2 >= rr*rr) return 0;
    const d=Math.sqrt(d2);
    // A ball released by a guide can land exactly on a joint.
    const normal = d===0 ? Math.atan2(uy-b.vy,ux-b.vx) : 0;
    const nx=d===0 ? Math.cos(normal) : dx/d, ny=d===0 ? Math.sin(normal) : dy/d;
    b.x += nx * (rr-d);
    b.y += ny * (rr-d);
    const vn=(b.vx-ux)*nx+(b.vy-uy)*ny;
    if (vn >= 0) return 0;
    const friction=clamp(((b.vy-uy)*nx-(b.vx-ux)*ny)*0.085, vn*0.14, -vn*0.14);
    b.vx += -(1+e)*vn*nx + friction*ny;
    b.vy += -(1+e)*vn*ny - friction*nx;
    return -vn;
  }

  hitBat(bat) {
    const b = this.b;
    if (b.y < bat.y-100) return;
    const tip=batEnd(bat,bat.angle), dx=tip.x-bat.x,dy=tip.y-bat.y;
    const t=clamp(((b.x-bat.x)*dx+(b.y-bat.y)*dy)/(bat.length*bat.length),0,1);
    const ux = -bat.side*bat.omega*dy*t, uy=bat.side*bat.omega*dx*t;
    const impact=this.contact(bat.x+dx*t,bat.y+dy*t,14-6*t,bat.omega < 0 ? 0.66 : 0.32,ux,uy);
    if (impact > 330 && bat.omega < 0 && !bat.struck) {
      bat.struck=true;
      this.sfx('bat',impact);
    }
  }

  hitWall(w) {
    const b = this.b;
    if (b.x<w.left || b.x>w.right || b.y<w.top || b.y>w.bottom) return;
    const f=clamp(((b.x-w.x)*w.dx+(b.y-w.y)*w.dy)/w.length2,0,1);
    const x=w.x+f*w.dx, y=w.y+f*w.dy;
    if (w.kind === 'target' && targets[w.id].bank === 3) {
      // Fuel switches are flush with the pod floor and can be rolled over.
      if (this.downUntil[w.id] < this.time && (x-b.x)**2+(y-b.y)**2 < (R+4)**2) this.drop(w.id);
      return;
    }
    const strength=this.contact(x,y,w.radius, w.kind==='target' ? 0.67 : 0.59);
    if (strength < 42) return;
    if (w.kind === 'sling' && this.time-this.slingTime[w.id] > 0.19) {
      this.slingTime[w.id] = this.time;
      b.vx = (1-2*w.id)*(665+this.random()*210);
      b.vy = -Math.min(1120, 495+strength*0.46+this.random()*240);
      this.award(500);
      this.announce('Slingshot!',0.7);
      this.sfx('sling');
    } else if (w.kind === 'target' && this.downUntil[w.id] < this.time) {
      this.drop(w.id);
    } else if (strength > 225 && this.time-this.lastRail > 0.1) {
      this.lastRail = this.time;
      this.sfx('rail',strength);
    }
  }

  hitBumper(p,i) {
    const b = this.b;
    const force = this.contact(p.x,p.y,p.r,0.86);
    if (!force || this.time-this.bumpTime[i] < 0.104) return;
    this.bumpTime[i] = this.time;
    this.combo = this.time-this.lastBump < 0.63 ? Math.min(this.combo+1,6) : 0;
    this.lastBump = this.time;
    this.bumperHits++;
    const a=Math.atan2(b.y-p.y,b.x-p.x) + (this.random()-0.5)*0.22;
    const impulse = Math.max(230, (p.blue ? 730 : 935) - force*0.57);
    b.vx += Math.cos(a)*impulse;
    b.vy += Math.sin(a)*impulse;
    this.award(500+250*this.combo);
    this.sfx('bumper',this.combo);
    if (this.combo === 2) {
      this.announce('Weapons\nUpgraded',1.65,2);
      this.sfx('upgrade');
    } else if (this.combo > 2) this.announce('Bumper\nBonus!',0.9,1);
  }

  roll() {
    const b = this.b;
    b.vy += gravity*STEP;
    b.vx *= 1-0.123*STEP;
    b.vy *= 1-0.123*STEP;
    b.x += b.vx*STEP;
    b.y += b.vy*STEP;
    for (const w of walls) this.hitWall(w);
    for (let i=0; i<bumpers.length; i++) this.hitBumper(bumpers[i],i);
    for (const bat of this.bats) this.hitBat(bat);
    for (let i=0; i<lanes.length; i++) {
      if (atSwitch(b,lanes[i]) && this.time-this.laneTime[i] > 0.64) this.rollover(i);
    }
    if (this.time-this.lastRamp > 1.25) {
      if (atSwitch(b,wormhole)) return this.triggerOrbit('worm');
      if (b.vy < -170 && atSwitch(b,leftRamp)) return this.triggerOrbit('left');
      if (b.vy < -170 && atSwitch(b,rightRamp)) return this.triggerOrbit('right');
    }
    if (b.y > 1260 && (b.x < 100 || b.x > 660)) {
      const side = b.x < 100 ? 0 : 1;
      if (this.kickback === side) {
        this.kickback = -1;
        b.vy = -1580;
        b.vx = side ? -96 : 96;
        this.announce('Kickback!',1,2);
        this.sfx('sling');
      } else return this.drain();
    }
    if (b.y > 1380) return this.drain();
    // At the speed cap, the ball travels less than 1/5 of a diameter per step.
    const v = speed(b);
    if (v > 2390) {
      b.vx *= 2390/v;
      b.vy *= 2390/v;
    }
    // A pinched ball can also chatter between two rubbers at nonzero speed.
    // Count confinement to a single ball diameter separately from low speed.
    this.idle = v < 54 ? this.idle+STEP : 0;
    if ((b.x-this.anchor.x)**2 + (b.y-this.anchor.y)**2 > (2*R)**2) {
      this.anchor.x = b.x;
      this.anchor.y = b.y;
      this.localTime = 0;
    } else this.localTime += STEP;
    if (this.idle > 1.5 || this.localTime > 1.5) {
      const left = b.x < 330;
      b.vx += left ? 285 : -285;
      b.vy -= 560;
      this.idle = this.localTime = 0;
      this.sfx('eject');
    }
  }

  step() {
    this.time += STEP;
    if (this.time >= this.eventUntil) this.priority = 0;
    for (const bat of this.bats) this.swing(bat);
    if (this.phase === 'ready') {
      const auto = this.demoMode && !this.pulling;
      if (this.pulling || (auto && this.time > this.nextLaunch-0.77)) {
        const prev=this.pull;
        this.pull = Math.min(1, this.pull + STEP*(auto ? this.autoPower/0.77 : 1.12));
        if (Math.floor(this.pull*12) !== Math.floor(prev*12)) this.sfx('ratchet',this.pull);
        Object.assign(this.b,table(802+this.pull*3,981+this.pull*27));
        if (auto && this.time >= this.nextLaunch) this.launch(this.pull);
      }
    } else if (this.phase === 'playing') {
      if (this.route) this.followRail();
      else this.roll();
    } else if (this.phase === 'drain' && this.time >= this.resumeAt) {
      this.nextBall();
    } else if (this.phase === 'gameover' && this.demoMode && this.time >= this.resumeAt) {
      this.start(true);
    }
  }
}
