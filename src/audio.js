// A single lazy WebAudio engine makes the original cabinet audible offline with no files.
export class Audio {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.analyser = null;
    this.waveBuf = null;
    this.muted = false;
    this.lastRail = -1;
  }

  unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AC({sampleRate:44100,latencyHint:'interactive'});
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.8;
      const compressor = this.ctx.createDynamicsCompressor();
      compressor.threshold.value = -9;
      compressor.knee.value = 5;
      compressor.ratio.value = 4;
      compressor.attack.value = .003;
      compressor.release.value = .11;
      this.bus = this.ctx.createBiquadFilter();
      this.bus.frequency.value = 5300;
      this.bus.connect(compressor);
      compressor.connect(this.master);
      this.master.connect(this.ctx.destination);
      const media = this.ctx.createMediaStreamDestination();
      this.master.connect(media);
      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 256;
      this.waveBuf = new Uint8Array(this.analyser.fftSize);
      this.master.connect(this.analyser);
      window.__PINBALL_AUDIO_DEST__ = media;
    }
    if (this.ctx.state !== 'running') this.ctx.resume();
    return this.ctx;
  }

  getWaveform() {
    if (!this.analyser || !this.waveBuf) return null;
    this.analyser.getByteTimeDomainData(this.waveBuf);
    return this.waveBuf;
  }

  mute() {
    this.muted = !this.muted;
    if (this.ctx) this.master.gain.setTargetAtTime(this.muted ? 0 : .8,this.ctx.currentTime,.012);
  }

  osc(freq,delay,duration,shape='triangle',gain=.2,endFreq=freq) {
    const c=this.ctx,t=c.currentTime+delay;
    const o=c.createOscillator(),v=c.createGain();
    o.type=shape;o.frequency.setValueAtTime(Math.max(20,freq),t);
    if(endFreq!==freq)o.frequency.exponentialRampToValueAtTime(Math.max(20,endFreq),t+duration);
    v.gain.setValueAtTime(.0001,t);
    v.gain.exponentialRampToValueAtTime(Math.max(.0001,gain),t+.006);
    v.gain.exponentialRampToValueAtTime(gain*.22,t+duration*.53);
    v.gain.exponentialRampToValueAtTime(.0001,t+duration);
    o.connect(v);v.connect(this.bus);o.start(t);o.stop(t+duration+.015);
    return {oscillator:o,gain:v};
  }

  noise(delay,duration,gain=.16,filter=1800,type='bandpass') {
    const c=this.ctx,t=c.currentTime+delay;
    const size=Math.ceil(c.sampleRate*duration),b=c.createBuffer(1,size,c.sampleRate),d=b.getChannelData(0);
    // Independent deterministic samples avoid attaching huge PCM files.
    for(let i=0;i<size;i++){
      let v=Math.sin((i+1)*12.9898)*43758.5453;v-=Math.floor(v);
      let q=Math.sin((i+1)*78.233)*143758.5453;q-=Math.floor(q);
      d[i]=(v+q-1)*Math.exp(-i/(size*.20));
    }
    const s=c.createBufferSource(),f=c.createBiquadFilter(),v=c.createGain();
    s.buffer=b;f.type=type;f.frequency.value=filter;f.Q.value=.8;
    v.gain.setValueAtTime(Math.max(.0001,gain),t);
    v.gain.exponentialRampToValueAtTime(.0001,t+duration);
    s.connect(f);f.connect(v);v.connect(this.bus);s.start(t);s.stop(t+duration+.01)
  }

  play(name,argument=0) {
    if (this.ctx.state!=='running' && name!=='start') return;
    const t=this.ctx.currentTime;
    switch(name){
      case 'start': {
        [523.25,659.25,783.99,1046.5,1318.5].forEach((f,i)=>this.osc(f,i*.106,.79,'sine',.12,f*.996));
        this.osc(261.63,0,.83,'triangle',.065,523.25);break;
      }
      case 'ratchet': {
        const a=Math.max(.18,argument);
        this.noise(0,.032,.045,1800,'highpass');
        this.osc(850+a*190,.005,.032,'square',.044,350);break;
      }
      case 'launch':
        this.osc(190,.01,.48,'triangle',.25,650);
        this.osc(72,0,.22,'sawtooth',.11,194);
        this.osc(178,.1,.20,'sine',.20,92);
        this.noise(.04,.15,.12,2400,'bandpass');break;
      case 'flipUp':
        this.osc(174,.001,.062,'square',.12,83);
        this.noise(0,.058,.48,2600,'highpass');
        this.osc(1410,.001,.016,'square',.04,730);break;
      case 'flipDown':
        this.osc(112,.001,.07,'square',.082,65);
        this.noise(0,.043,.32,2300,'highpass');break;
      case 'bat': {
        const f=clamp(125+argument*.135,220,560);
        this.osc(f,0,.34,'sine',.25,f*1.88);
        this.osc(f*.503,.005,.29,'triangle',.13,f*.84);
        this.noise(.004,.055,.08,2900,'bandpass');break;
      }
      case 'bumper': {
        const step=Math.min(7,argument);
        const f=825+step*71;
        this.osc(f,0,.47,'sine',.26,f*.52);
        this.osc(f*1.53,.006,.23,'triangle',.13,f*.91);
        this.osc(137,.004,.085,'sine',.08,57);break;
      }
      case 'sling':
        this.noise(0,.15,.19,1100,'bandpass');
        this.osc(190,.004,.28,'triangle',.18,58);
        this.osc(780,.003,.13,'sawtooth',.10,160);break;
      case 'target':
        this.osc([659,783,988][Math.abs(argument)%3],0,.18,'square',.095);
        this.osc([1318,1568,1976][Math.abs(argument)%3],.014,.11,'sine',.08,711);break;
      case 'lane':
        this.osc([659,784,988][Math.abs(argument)%3],0,.135,'sine',.09);
        this.osc([1318,1568,1976][Math.abs(argument)%3],.023,.09,'sine',.05,895);break;
      case 'ramp':
        this.noise(0,.60,.1,650,'lowpass');
        this.osc(115,.01,.67,'sawtooth',.11,1080);
        this.osc(240,.12,.56,'triangle',.1,1600);
        [392,523,659,784,1046].forEach((f,i)=>this.osc(f,.49+i*.047,.34,'sine',.10));break;
      case 'upgrade':
      case 'complete':
        [523.25,659.25,783.99,1046.5,1318.5].forEach((f,i)=>this.osc(f,i*.056,.45,'sine',name==='complete'?.18:.12,f*1.002));
        this.osc(196,0,.48,'triangle',.09,392);break;
      case 'drain':
        this.osc(392,0,.88,'sawtooth',.15,52);
        this.osc(196,0,.85,'sine',.11,39);
        this.noise(.14,.37,.08,480,'lowpass');break;
      case 'save':
        this.osc(196,0,.16,'triangle',.16,392);this.osc(659,.09,.28,'sine',.10,1046);break;
      case 'nudge':
        this.noise(0,.11,.13,460,'lowpass');this.osc(69,0,.11,'triangle',.13,112);break;
      case 'rail':
        if(t-this.lastRail>.11){
          this.noise(0,.054,.18,2300);
          this.osc(392,0,.061,'triangle',.065,185);
          this.lastRail=t;
        }
        break;
      case 'eject':
        this.osc(230,.01,.18,'triangle',.11,410);break;
      default:
        break;
    }
  }
}

function clamp(x,a,b){return Math.max(a,Math.min(b,x))}

