import {Game} from './game.js';
import {Audio} from './audio.js';
import {STEP} from './table.js';
import {renderer} from './render.js';
import {box,linear} from './art.js';

const canvas=document.querySelector('canvas');
const c=canvas.getContext('2d',{alpha:false});
const draw=renderer(c);
const params=new URLSearchParams(location.search);
const capture=params.get('demo')==='1';
const audio=new Audio();
audio.unlock();
const game=new Game((name,value)=>audio.play(name,value),capture);
game.xray=params.get('xray')==='1';
const touch=matchMedia('(any-pointer: coarse)');
const held=new Map();
let hover=false,menu=-1,help=false,highlight=-1;
const menus=[
  ['Game',0,110,['New Game','Auto-Play','X-Ray','Sound','Controls']],
  ['Options',110,248,['Auto-Play','X-Ray','Sound']],
  ['Help',248,333,['Controls']],
];
const keys={KeyZ:'Left',ArrowLeft:'Left',Slash:'Right',ArrowRight:'Right',
  Space:'Launch',KeyX:'Nudge L',Period:'Nudge R',KeyD:'Auto-Play',KeyV:'X-Ray',KeyM:'Sound',F2:'New Game',F1:'Controls'};
const strip=['Left','Nudge L','Launch','Nudge R','Right','X-Ray','Auto-Play','Sound'];
const short={'Auto-Play':'D','X-Ray':'V',Sound:'M','New Game':'F2',Controls:'F1'};
const visible=()=>!capture&&(hover||touch.matches);
function reset(demo){
  menu=-1;help=false;held.clear();
  game.start(demo);
}
window.__PINBALL_API__={
  getState:()=>game.getState(),
  startDemo(){audio.unlock();reset(true)},
  stopDemo(){game.setDemo(false)},
  newGame(){reset(false)},
  launchBall(){audio.unlock();game.launch()},
  setXRay(v){game.xray=!!v},
};

function command(action,id){
  menu=-1;
  if(action==='Controls'){help=!help;return}
  if(action==='New Game'){reset(false);return}
  if(action==='Sound'){audio.mute();return}
  if(action==='X-Ray'){game.xray=!game.xray;return}
  if(help)return;
  if(action==='Auto-Play'){game.setDemo(!game.demoMode);return}
  if(action==='Nudge L'||action==='Nudge R'){game.nudge(action==='Nudge L'?-1:1);return}
  held.set(id,action);
  if(action==='Launch')game.charge(true);
  else game.bats[action==='Left'?0:1].manual=true;
}
function release(id){
  const action=held.get(id);
  held.delete(id);
  if(!action||[...held.values()].includes(action))return;
  if(action==='Launch')game.charge(false);
  else game.bats[action==='Left'?0:1].manual=false;
}
window.addEventListener('keydown',e=>{
  if(e.code==='Escape'){menu=-1;help=false;return}
  if(!keys[e.code]||e.metaKey||e.ctrlKey)return;
  e.preventDefault();
  if(!e.repeat){audio.unlock();command(keys[e.code],e.code)}
});
window.addEventListener('keyup',e=>release(e.code));
window.addEventListener('blur',()=>{
  held.clear();
  game.bats.forEach(b=>b.manual=false);
  game.pulling=false;
  hover=false;
});
function position(e){
  const r=canvas.getBoundingClientRect();
  return [(e.clientX-r.left)*1464/r.width,(e.clientY-r.top)*1080/r.height];
}
function rowAt(x,y){
  if(menu<0||x<menus[menu][1]||x>menus[menu][1]+325)return -1;
  return Math.floor((y-52)/60);
}
canvas.onpointermove=e=>{
  hover=true;
  const [x,y]=position(e);
  highlight=rowAt(x,y);
  canvas.style.cursor=y<52||menu>=0||help||(visible()&&y>986)?'pointer':'default';
};
canvas.onpointerleave=()=>{hover=false};
canvas.onpointerdown=e=>{
  audio.unlock();
  canvas.setPointerCapture(e.pointerId);
  const [x,y]=position(e);
  if(help){help=false;return}
  if(y<52){
    const selected=menus.findIndex(([,a,b])=>x>=a&&x<b);
    menu=menu===selected?-1:selected;highlight=-1;return;
  }
  if(menu>=0){
    const action=menus[menu][3][rowAt(x,y)];
    menu=-1;
    if(action)command(action,e.pointerId);
    return;
  }
  if(visible()&&y>=986&&x>=12&&x<1452){
    command(strip[Math.floor((x-12)/180)],e.pointerId);
  }else if(!capture&&e.pointerType==='touch'){
    command(x>740?'Launch':x<445?'Left':'Right',e.pointerId);
  }
};
canvas.onlostpointercapture=e=>release(e.pointerId);
canvas.oncontextmenu=e=>e.preventDefault();

function ui(){
  c.save();
  box(c,0,0,1464,52,linear(c,0,0,0,52,'#f0f0ef','#f0f3f5','#eeeef0'));
  box(c,0,0,1464,2,'#a59b56');
  c.font='30px Arial';
  for(const [i,[label,x]] of menus.entries()){
    if(i===menu)box(c,x,3,menus[i][2]-x,48,'#153e90');
    c.fillStyle=i===menu?'white':'#151315';
    c.fillText(label,x+11,37);
    c.fillRect(x+11,39,13,2);
  }
  if(menu>=0){
    const [,x,,rows]=menus[menu];
    box(c,x,52,325,rows.length*60+4,'#ecebe7','#777',3);
    rows.forEach((label,i)=>{
      if(i===highlight)box(c,x+3,55+60*i,319,58,'#153e90');
      c.fillStyle=i===highlight?'white':'#111';
      if((label==='Sound'&&!audio.muted)||(label==='Auto-Play'&&game.demoMode)||(label==='X-Ray'&&game.xray))c.fillText('✓',x+7,92+i*60);
      c.fillText(label,x+46,92+i*60);
      c.fillText(short[label],x+252,92+i*60);
    });
  }else if(help){
    box(c,0,52,1464,1028,'#0007');
    box(c,367,242,730,544,'#edece9','#eee',4);
    box(c,370,245,724,65,linear(c,370,250,1094,250,'#0f2874','#2683c5'));
    c.fillStyle='white';c.fillText('Space Cadet   •   Controls',395,289);c.fillText('×',1048,288);
    c.fillStyle='#191925';
    ['Z / ←     and     / or →     Left and right flippers','Space     Hold and release to launch','X   /   .     Nudge left or right','D   /   V     Auto-Play  /  X-Ray physics & waveform','M            Sound on or off','F2           New game','Hit the center targets, then score 9 hits.','Click to close or press Esc'].forEach((s,i)=>c.fillText(s,395,362+54*i));
  }else if(visible()){
    box(c,12,986,1440,84,'#111328e6','#d6daff75',2,40);
    c.textAlign='center';c.font='500 28px Arial';
    strip.forEach((label,i)=>{
      const active=[...held.values()].includes(label)||(label==='Auto-Play'&&game.demoMode)||(label==='X-Ray'&&game.xray);
      if(active)box(c,18+180*i,992,168,72,'#49427c',null,1,36);
      c.fillStyle=active?'white':'#deddf9';
      c.fillText(label==='Sound'&&audio.muted?'Unmute':label,102+180*i,1038);
    });
  }
  c.restore();
}
let last=performance.now(),accumulator=0;
function update(now){
  if(menu===-1&&!help&&!document.hidden){
    accumulator+=Math.min(.1,(now-last)/1000);
    while(accumulator>=STEP){game.step();accumulator-=STEP}
  }
  last=now;
  draw(game,audio.getWaveform());
  ui();
  requestAnimationFrame(update);
}
requestAnimationFrame(update);
