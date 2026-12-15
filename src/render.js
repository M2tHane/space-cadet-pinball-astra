import {R,project,batEnd,bumpers,targets,lanes,guides,slingEdges,walls,clamp} from './table.js';
import {box,chrome,glow,line,linear,oval,path,radial,stroke,screw,layer,rng,TAU,texture} from './art.js';
import {makePanel} from './hud.js';

function lamp(c,x,y,r,color,on=false){
  oval(c,x,y+1,r+1,r,'#090c17');
  oval(c,x,y,r,r*.89,radial(c,x-1,y-1,r*1.25,on?'#fff':color,color,'#090915'));
  if(on) {
    glow(c,x,y,r*1.7,color+'55');
    oval(c,x-r*.15,y-r*.13,r*.32,r*.29,'#fffbd0c2');
  }
}

// The branches of the nebula connect to form irregular cells in the enamel.
function nebula(c){
  const random=rng(914);
  c.save();
  c.clip(new Path2D('M207 209L535 213L595 323L592 407L622 439L639 598L698 631L738 935L565 1000L288 995L64 967L100 676L207 607L256 534L337 465L327 386L214 363Z'));
  const wash=radial(c,409,674,383,'#4585b01a','#09103918','#08133604');
  box(c,12,77,800,934,wash);
  let previous=[];
  for(let i=0;i<=24;i++){
    let a=i*TAU/24;
    const branch=[];
    for(let j=0;j<12;j++){
      a+=(random()-.5)*.14;
      const r=108+j*34+random()*17;
      branch.push([445+Math.cos(a)*r,720+Math.sin(a)*r*1.03]);
    }
    for(let j=1;j<branch.length;j++){
      const p=branch[j-1],q=branch[j],mx=(p[0]+q[0])*.5+(random()-.5)*16;
      const my=(p[1]+q[1])*.5+(random()-.5)*19;
      const pts=[p,[mx,my],q];
      const strength=1-j*.056;
      line(c,pts,'#96bee10a',10*strength);
      line(c,pts,'#90bbdc21',5*strength);
      if(i>0 && random()<.35){
        const v=previous[j];
        line(c,[q,[q[0]*.6+v[0]*.4+random()*12-6,q[1]*.6+v[1]*.4+random()*19-9],v],'#80b7dc1f',3*strength);
      }
    }
    previous=branch;
  }
  c.restore();
}

function fieldArt(c) {
  // Explorer with swept wings and twin exhaust trails.
  stroke(c,'M333 374L368 432M347 370L384 430',[7,'#202334'],[3,'#366044']);
  path(c,'M291 346L314 340L324 329L342 331L358 325L349 364L339 379L326 367Z',
    linear(c,310,359,355,341,'#29304a','#707d88','#37303c','#566578','#202032'),'#374969',3);
  path(c,'M304 345L323 344L337 366ZM351 331L334 340L344 355Z','#7e869478');
  stroke(c,'M329 342L342 367',[12,'#363144'],[7,chrome(c,330,350,8,-4,true)]);
  oval(c,342,369,6,4,'#271f25','#666373',2,-.25);
  const flare='M339 426L373 430Q391 406 402 431L422 435L435 444L432 489L408 490L398 504L383 497Z';
  path(c,flare,radial(c,387,453,48,'#de9877','#984437','#582021','#2f1217'),'#506279',4);
  texture(c,flare,341,418,97,90,970,['#f0ad8530','#290b0658','#6d160c32'],4);
  path(c,'M362 436L384 447L382 428L396 450L421 443L404 461L408 481L383 473Z','#f5b2902c');
  lamp(c,422,449,9,'#944918');
  lamp(c,420,476,9,'#802674');
  lamp(c,422,426,8,'#0b1b5a');
  // Individual rocks share the same light source, with shadows inside each crater.
  const random=rng(840);
  for(const [x,y,r] of [[511,437,28],[541,398,17],[506,389,19],[533,364,15],[514,331,15]]){
    const corners=[];
    for(let i=0;i<13;i++){
      const a=i*TAU/13,d=r*(.86+random()*.29);
      corners.push([x+Math.cos(a)*d,y+Math.sin(a)*d*.96]);
    }
    const rock='M'+corners.join('L')+'Z';
    path(c,rock,radial(c,x-r*.5,y-r*.3,r*1.7,'#625f58','#484444','#2b2b32'),'#44536d',4);
    texture(c,rock,x-r,y-r,r*2,r*2,80,['#a99a7527','#150c112f']);
    if(y<=365){
      oval(c,x+1,y+1,r*.71,r*.56,radial(c,x,y,r,'#141b55','#030d31'),'#253550',2,.2);
    }else for(let i=0;i<9;i++){
      const a=random()*TAU,d=r*(.2+.55*random()),u=x+Math.sin(a)*d,v=y+Math.cos(a)*d*.88;
      const cr=(.06+random()*.13)*r;
      oval(c,u,v+1.7,cr,cr*.71,'#81756e69',null,1,a);
      oval(c,u,v,cr,cr*.71,'#242029cc',null,1,a);
    }
  }
  path(c,'M493 370L507 349L514 348L500 367Z','#566985');
  lamp(c,555,336,8,'#0b1651');
  const arrow='M516 575L507 531L494 538L504 515L536 492L508 498L567 458L547 460L638 390L619 481L612 469L572 540L569 520L549 553Z';
  path(c,arrow,linear(c,516,569,614,399,'#ad3221','#722d26','#432637'),'#46627d',4);
  texture(c,arrow,494,390,145,186,750,['#d57a5518','#09041216']);
  for(let i=0;i<3;i++)path(c,`M${525+23*i} ${517-i*33}l32 -23 -5 34Z`,'#081855','#4e1b1d',2);
  path(c,'M277 628L291 632L291 627L310 641L305 651L291 642L285 649Z','#657998');
  path(c,'M283 629L291 636L299 645L289 639Z','#a0acd8');
  path(c,'M267 707L277 699L281 690L287 697L297 694L294 704L301 710L291 716L294 729L281 722L270 725L272 715Z',
    radial(c,282,708,17,'#172c89','#101c56','#172444'));
}
function cabinet(c){
  path(c,'M171 52H719L889 1080H0Z',linear(c,0,52,0,1080,'#343434','#585858','#6a6968','#555451','#363635'));
  path(c,'M182 55H708L871 1080H17Z',radial(c,539,513,512,'#2b1915','#1c1412','#161313'));
  path(c,'M181 53H709V77H182Z',linear(c,181,54,181,77,'#302e2d','#4e4d4d','#3c3c3e'));
  for(const side of [1,-1]){
    c.save();
    if(side<0){c.translate(890,0);c.scale(-1,1)}
    path(c,'M171 52H182L17 1080H0Z',linear(c,118,140,15,1080,'#151514','#8a8886','#635f5e','#444240','#202021'));
    stroke(c,'M179 68L12 1079',[4,'#c4beba29'],[2,'#ffffff1a']);
    stroke(c,'M184 67L19 1079',[6,'#090a0b8a']);
    c.restore();
  }
  for(const [x,y,r] of [[641,106,84],[673,135,35],[517,84,21],[699,484,102],[176,192,24]]){
    c.save();
    c.translate(x,y);c.scale(1,.85);
    oval(c,0,0,r,r,radial(c,0,0,r,'#f1dacf',[.12,'#b59587'],[.23,'#734341'],[.48,'#622e28a1'],'#542a2800'));
    for(let i=0;i<9;i++){
      const u=r*(.19+i*.063);
      oval(c,0,0,u,u,null,i%2?'#eddcb809':'#1009050b',i%3+1);
    }
    c.restore();
  }
  path(c,'M54 995L96 670L119 451L168 367L160 294L206 201Q144 92 257 98L331 135Q655 40 684 311L624 462L635 571L684 600L692 681L729 652L775 998L720 971L633 1030L635 1080H259V1030L116 924L108 996Z',
    radial(c,363,579,550,'#2a3451','#1d2643','#131a32','#0b1120'),'#511811',7);
  const random=rng(715);
  const boardClip=new Path2D('M187 61H703L849 1045H38Z');
  c.save();c.clip(boardClip);
  const grains=document.createElement('canvas');grains.width=256;grains.height=256;
  const image=grains.getContext('2d').createImageData(256,256);
  for(let i=0;i<256*256;i++){
    const v=69+Math.floor(random()*116),j=i*4;
    image.data[j]=v;image.data[j+1]=v;image.data[j+2]=v;image.data[j+3]=Math.floor(random()*24);
  }
  grains.getContext('2d').putImageData(image,0,0);
  const pattern=c.createPattern(grains,'repeat');c.globalAlpha=.72;c.fillStyle=pattern;c.fillRect(0,55,900,1000);
  c.globalAlpha=1;
  const reflection=c.createLinearGradient(175,160,846,840);
  reflection.addColorStop(0,'#708bd40a');reflection.addColorStop(.27,'#8bb2f709');
  reflection.addColorStop(.5,'#0d284106');reflection.addColorStop(.75,'#7e96c404');
  reflection.addColorStop(1,'#f0c4890c');c.fillStyle=reflection;c.fillRect(0,55,900,1000);
  c.restore();
  nebula(c);
  fieldArt(c);

  // Purple crest and three illuminated recesses behind the bats.
  const crown='M286 1064L351 1043L329 994L306 968L368 993Q391 999 382 957L368 822L423 969Q444 1016 466 972L518 822L506 960Q498 1006 524 993L589 965L550 1042L605 1064L562 1085H347Z';
  path(c,crown,linear(c,444,823,444,1064,'#502544','#724d76','#644779'),'#301936',7);
  stroke(c,'M381 882L396 969M509 879L492 971',[7,'#9d658829'],[2,'#e298ab30']);
  for(const [x,d] of [[370,'M329 929L375 970Q390 1009 362 990Z'],[520,'M561 929L515 970Q500 1009 528 990Z'],[445,'M445 902L463 965Q461 995 433 985Q424 982 429 961Z']]){
    path(c,d,radial(c,x,979,64,'#574dba','#3c3692','#29235a','#1b1d41'),'#251b3a',5);
    glow(c,x,975,28,'#7165ce50',1.25);
  }
  for(const [x,y] of [[445,1030],[445,1068]])lamp(c,x,y,y===1030?13:8,y===1030?'#736503':'#635479');
  for(const side of [1,-1]){
    c.save();
    if(side<0){c.translate(890,0);c.scale(-1,1)}
    const fin='M142 907L163 909L200 936L210 946L248 964L283 993L321 995L354 1039L300 1057L281 1038L238 1006L211 991L198 966L157 932Z';
    if(side<0){
      c.translate(308,1005);
      c.scale(.75,.72);
      c.translate(-308,-1005);
    }
    path(c,fin,linear(c,172,913,287,1042,'#1c2634','#494d4b','#945c33','#694032'),'#394858',4);
    path(c,'M187 939L209 953L243 961L258 982L294 999L326 1021L335 1040L303 1050L293 1032L242 1001L219 990Z',linear(c,230,960,284,1033,'#bf8960','#744123','#975c3c'));
    texture(c,fin,132,904,235,159,2000,['#f9d4a822','#61301536','#19152336'],3);
    stroke(c,'M153 913L166 918L186 936L198 938L212 950L186 942L155 917Z',[8,'#4c5c69'],[3,'#1b2229']);
    stroke(c,'M164 916L191 934L212 942',[3,'#969e9e87']);
    if(side<0){
      c.translate(308,1005);
      c.scale(1/.75,1/.72);
      c.translate(-308,-1005);
    }
    stroke(c,'M212 851Q190 902 293 949',[41,'#05070e4c'],[29,'#242731'],[21,linear(c,220,875,293,949,'#172332','#172a27','#47511d','#733424')]);
    stroke(c,'M216 861Q218 899 279 927',[5,'#81878044']);
    oval(c,294,948,12,11,radial(c,291,945,18,'#803b23','#443533','#2a3040'));
    glow(c,249,917,20,'#63843240');
    stroke(c,'M114 924L255 1031L253 1080',[9,'#381615'],[3,'#8a4531']);
    screw(c,244,1036,7);
    c.restore();
  }
  c.font='italic 900 21px Arial';c.fillStyle='#48201a';c.lineWidth=1.6;c.strokeStyle='#421813';
  c.strokeText('CINEMATRONICS',36,1045,179);c.fillText('CINEMATRONICS',36,1045,179);
  c.strokeText('MAXIS',713,1045,70);c.fillText('MAXIS',713,1045,70);
}

function orbit(c){
  c.save();c.lineCap='butt';
  stroke(c,'M809 999L750 543M724 400L713 304',
    [54,'#25100f'],[49,'#521e13'],[40,'#271715'],[35,linear(c,400,134,473,690,'#42322c','#82533d','#643d2c')]);
  const arch='M718 310Q698 198 539 137Q450 111 333 137Q293 95 233 116Q181 128 195 169';
  stroke(c,arch,[37,'#220e0e'],[32,'#481713'],[27,'#241817'],[22,linear(c,190,122,717,251,'#79716c','#544947','#84756b','#413635','#705c50')]);
  stroke(c,'M710 316Q689 208 533 145Q443 122 333 145M315 135Q273 103 228 126Q201 138 201 157',[6,'#b5836d66']);
  stroke(c,'M716 292Q690 193 539 133Q451 105 331 133Q286 87 219 120Q178 142 195 169',[3,'#b5ada943']);
  stroke(c,'M734 306Q705 180 536 120Q449 91 340 120M326 119Q272 71 210 109Q165 140 185 177',[5,'#1c1014'],[2,'#66241b']);
  stroke(c,'M829 995L769 546M744 394L730 307',[10,'#341008'],[5,'#736765']);
  stroke(c,'M809 996L748 537',[34,linear(c,756,746,795,741,'#452216','#845238','#74442d','#754936','#543024')],[15,'#dc8e4f20']);
  stroke(c,'M827 994L767 543M744 392L731 317',[9,'#7c7068'],[4,'#c0c0ad66']);
  path(c,'M736 594Q772 578 777 627L740 641Z','#d5997855');
  path(c,'M742 677L778 654L781 684Z','#dc97745e');
  texture(c,'M699 313L732 304L748 394L708 405Z',699,307,50,100,1400,['#37190f36','#54221747','#f5b89936'],4);
  texture(c,'M727 545L768 530L828 993L789 995Z',727,530,103,471,5000,['#fce6ca1a','#180b0615','#81371335'],3);
  stroke(c,'M740 558L802 988',[4,'#ffb47722']);
  c.restore();
  stroke(c,'M184 391Q143 293 222 201',[21,'#581a12'],[15,'#31292d'],[8,'#8e7c73'],[3,'#cdab92']);
  for(const [x,y,a] of [[217,119,-.4],[260,111,0],[306,126,.6],[334,136,-.65],[403,123,0],[486,123,0],[555,137,.51],[616,166,.85],[676,225,.76],[713,301,1.23],[726,403,1.16],[744,520,1.18],[762,652,1.19]]){
    c.save();c.translate(x,y);c.rotate(a);
    const big=x>=555||x===334;
    if (x<555&&!big) {
      box(c,-5,-20,10,36,'#66251c6b');
      box(c,-4,-10,8,7,'#cb4734',null,1,1);
      box(c,-5,4,10,8,'#a92d1c',null,1,2);
      if(x===260){
        glow(c,0,1,21,'#e43a16d0');
        box(c,-7,-6,14,14,'#fb2f13',null,1,3);
        box(c,-3,-2,6,6,'#ff8365');
      } else screw(c,0,-17,3.5);
    } else if(big&&x<616) {
      box(c,-9,-18,18,35,chrome(c,-7,-10,12,22),'#312222',2,2);
      box(c,-12,3,24,12,'#7971709c');
      screw(c,-9,8,3);
    } else {
      box(c,-6,-18,12,36,'#65560e','#291b12',3,2);
      box(c,-4,-16,3,32,'#b1ac274d');
    }
    c.restore();
  }
  stroke(c,'M682 691Q686 670 738 657',[18,'#30292b'],[14,chrome(c,699,658,26,22)]);
  screw(c,683,691,10);
  path(c,'M506 214L508 163L535 157Q667 208 677 370L611 357L576 407L561 398Q649 259 506 214Z','#150f11','#571c16',6);
  stroke(c,'M517 206Q594 242 592 311M543 179L598 208',[15,'#391512'],[10,'#756862'],[4,'#9c948c']);
  for(const [i,[x,y,a]] of [[624,229,-.62],[649,274,-.3],[651,326,.06],[627,384,.39]].entries()){
    c.save();c.translate(x,y);c.rotate(a);
    box(c,-22,-19,45,35,chrome(c,-19,0,37,0,true),'#581e17',4,8);
    box(c,-16,-15,25,30,'#151418',null,1,5);
    box(c,-24,16,50,8,'#0a1640');
    if(i===3)box(c,-8,-5,26,24,'#e7d6c3');
    c.restore();
  }
  stroke(c,'M511 213L510 190L527 175L545 183',[20,'#2e1716'],[16,'#672c27'],[6,'#a99c91']);
  stroke(c,'M532 214Q576 249 586 283L589 311',[20,'#181416'],[15,chrome(c,547,264,19,-9)],[5,'#7b3222']);
  for(const [x,y,a] of [[521,209,-.87],[544,223,-.76],[566,249,-.55],[578,269,-.34],[585,292,-.15],[575,401,.54]]){
    c.save();c.translate(x,y);c.rotate(a);
    box(c,-8,-8,17,19,linear(c,-4,-6,1,11,'#534038','#afa39c','#512b20','#ce2e17'),'#3d1b19',2,3);
    box(c,-6,3,13,6,'#ee472981');
    c.restore();
  }
  stroke(c,'M574 399L612 353L667 370',[12,'#270f10'],[5,'#615955']);
  stroke(c,'M208 281Q195 348 229 359L320 404',[22,'#631b14'],[15,'#171216']);
  for(const [x,y] of [[208,281],[320,402],[525,174],[514,190],[569,402],[602,272],[160,448],[186,221]])screw(c,x,y,5);
  for(const [x,y] of [[243,315],[242,338],[248,360],[315,269],[344,260],[365,250],[392,239],[553,274],[565,292],[573,312],[556,425],[598,492],[588,524],[588,563],[601,598],[267,606],[266,632],[263,658],[208,170],[296,146],[128,760],[230,759],[660,759],[712,758]]){
    lamp(c,x,y,y>450?8:6,'#777000');
  }
  for(const [x,y] of [[349,530],[359,557],[371,586],[622,632],[531,271],[167,236],[666,168]])
    path(c,`M${x} ${y}l15 13 -16 5Z`,'#837806','#282218',2);
  oval(c,264,269,22,16,radial(c,264,269,20,'#b3c379','#193311','#101408','#70462a'),'#b57842',4);
  glow(c,263,268,16,'#7eb54d9a');
  for(let i=0;i<7;i++)oval(c,263+8*Math.cos(i*TAU/7),268+5*Math.sin(i*TAU/7),1.9,1,'#ccf6a783');
  oval(c,262,266,5,2,'#c3c388');
  for(const [x,y] of [[423,186],[467,186]]){
    box(c,x-5,y-17,10,51,linear(c,x,y-17,x,y+33,'#989387','#3c1519','#23161e','#b0ada5','#504c52'),null,1,3);
    screw(c,x,y+18,5);
  }
  for(const {u,v} of lanes){
    c.save();c.translate(u,v);if(v>500)c.rotate(u>445?-.08:.08);
    box(c,-6,-15,12,32,'#090915','#8d8989',2);
    box(c,-2,-12,4,25,chrome(c,-1,-12,1,23,true));
    c.restore();
  }
  for(const d of ['M138 766L131 837','M192 755L183 815','M698 754L709 877','M682 606L688 669','M642 577L672 598L661 624L629 604','M134 695Q81 718 63 989']){
    stroke(c,d,[19,'#1b1113'],[13,'#62231c'],[6,'#32100e'],[2,'#9b7974']);
  }
  for(const [a,b] of guides){
    line(c,[a,b],'#38383f',7);
    line(c,[a,b],'#bebdc4',3);
  }
  for(const [x,y] of [[114,855],[727,903]]){
    path(c,`M${x-12} ${y}h23l-10 26Z`,radial(c,x,y+12,17,'#fffda1','#e3d21f','#887409'),'#282610',2);
    glow(c,x,y+10,18,'#ffff565d');
  }
  lamp(c,170,838,8,'#75690c');
  for(const [x,y] of [[133,835],[183,813],[709,878],[683,607],[161,986],[777,982],[243,1038],[645,1038],[87,991]])screw(c,x,y,5);
  path(c,'M307 220L309 174L338 145L382 166L384 202Z','#191418','#55231c',5);
  stroke(c,'M311 225L383 196M393 370L475 389M609 505L614 585',[17,'#19161c'],[9,chrome(c,325,212,5,13)]);
  stroke(c,'M318 184L341 171',[28,'#171317'],[20,chrome(c,335,162,9,17)]);
  stroke(c,'M518 205L544 220M557 181L591 201',[22,'#261c1b'],[16,chrome(c,535,198,-8,18)]);
  stroke(c,'M629 587L665 610',[27,'#141419'],[21,chrome(c,655,586,-10,21)]);
  path(c,'M631 595L668 618L660 635L620 612Z',linear(c,641,600,634,626,'#635c5a','#121118','#030609'));
  path(c,'M687 598L679 608L684 671L723 652L712 598Z','#101321','#3c221d',4);
  path(c,'M697 581L700 565L710 582Z','#64264e');
  stroke(c,'M650 622L667 637M687 642L717 644',[4,'#0d111a63']);
  oval(c,667,564,10,9,'#563c0d','#848076',2);
  oval(c,664,562,5,3,'#978034');
  for(const [x,y] of [[349,190],[315,215],[375,187],[398,359],[472,382]])screw(c,x,y,6);
}

function pod(c){
  path(c,'M100 663L129 701L138 793Q173 809 192 742L223 697L242 663L252 518L178 403L93 598Z',
    linear(c,136,643,230,691,'#281822','#1c141a','#100e14','#080d1b'),'#20171f',4);
  stroke(c,'M239 537L234 654L221 678',[12,'#59241d'],[5,'#87422d'],[2,'#bd9e7c63']);
  path(c,'M113 576Q104 474 134 425L180 403L239 464L224 650Q224 680 200 704L180 768Q177 790 138 784Q147 703 119 688L90 654Z',
    linear(c,156,416,156,784,'#816c99','#8773a7','#987eb5','#64537f','#443754'),'#292039',6);
  path(c,'M98 642L123 594L139 637L178 619L159 650L179 690L147 665L117 677L120 649Z','#ae92d0','#7f649a',2);
  glow(c,166,636,72,'#9e7bc778',1.17);
  path(c,'M109 487L121 440L152 464L128 566L111 566Z','#dac2f329');
  oval(c,160,772,18,15,chrome(c,145,771,25,1,true));
  oval(c,164,774,13,15,'#120e16bb');
  path(c,'M176 435L230 417Q305 427 313 527L296 546L238 528L232 503Q211 494 181 478Z','#161428','#422a40',6);
  path(c,'M215 455L238 449L281 524Q329 570 311 572Q325 610 301 599L267 579L250 525Z',
    linear(c,225,470,305,602,'#402054','#a757ae','#ce64b5'),'#5885a0',5);
  path(c,'M181 442L215 424L240 464L211 484L194 480Z',linear(c,194,463,223,451,'#8f1c12','#0d123e','#882b84','#321c34'),'#4c1220',3);
  stroke(c,'M239 436L256 464M246 441L260 457',[10,'#672320'],[4,'#ad3722']);
  stroke(c,'M237 437L252 450L262 447M241 447L256 460L262 459',[4,'#66565a'],[2,'#c3b5aa']);
  screw(c,253,442,5);
  for(let i=0;i<5;i++)line(c,[[199+i*5,454-i*2],[203+i*5,466-i*2]],'#9574b367',2);
  for(const [x,y,w,col] of [[207,442,32,'#d229b1'],[227,472,33,'#fb4315'],[253,503,39,'#ffd81c'],[270,540,54,'#f8f52e']]){
    c.save();c.translate(x,y);c.rotate(-.42);
    box(c,-w/2,-8,w,16,linear(c,-w/2,0,w/2,0,'#413225',col,col,'#6a3b26'),'#2b1625',2.7,4);
    oval(c,0,-2,w*.2,4,'#ffffef85');
    c.restore();
  }
  glow(c,207,440,23,'#ea10cf88',.55);
  glow(c,227,473,23,'#ff4516d3',.75);
  oval(c,226,472,8,3,'#fff5bb',null,1,-.42);
  stroke(c,'M273 477Q279 498 300 488',[14,'#251c20'],[9,chrome(c,284,477,12,9)],[2,'#efe3d5']);
  screw(c,286,480,10);
  const bridge='M117 459C119 417 153 378 211 376C294 373 354 439 384 506L315 531C296 452 261 412 212 414Q170 416 171 461Z';
  c.save();
  c.clip(new Path2D(bridge));
  box(c,114,375,275,160,linear(c,209,381,173,490,'#382f48','#695484','#b394ce','#5b4776'));
  const ribs=[
    [132,414,152,441,178,436],[151,397,165,420,187,426],[184,384,198,405,207,416],
    [224,384,217,401,212,420],[262,391,242,404,238,423],[296,405,271,413,259,433],
    [326,424,293,426,275,448],[346,450,311,445,292,466],[365,476,327,466,302,487],
    [379,504,333,492,313,514]
  ];
  for(const [x,y,u,v,a,b] of ribs){
    line(c,[[x,y],[u,v],[a,b]],'#c4a5ec85',14);
    line(c,[[x,y-4],[u,v-4],[a,b-4]],'#ead9ff30',6);
  }
  stroke(c,'M114 455C134 342 310 338 383 501',[30,'#221a32a1'],[3,'#9184a958']);
  c.restore();
  path(c,bridge,null,'#221e36b8',3);
  stroke(c,'M173 458C169 393 275 377 315 531',[12,'#36264088'],[3,'#78618c9c']);
  stroke(c,'M171 451C164 408 257 374 305 504',[9,'#1f172990']);
  path(c,'M160 311H189L195 335V374L162 386Z',chrome(c,162,330,27,0,true),'#642019',2);
  path(c,'M159 310L188 310L193 332H165Z','#e9dace');
  oval(c,182,359,11,16,'#101d44','#263b66',3);
  lamp(c,182,353,6,'#908110');
  glow(c,187,379,14,'#428dff');
  oval(c,186,378,7,3,'#eaf3ff');
  stroke(c,'M176 386L190 408',[13,'#565464'],[9,'#fcf8ff']);
  oval(c,151,454,11,9,radial(c,151,453,13,'#b91b11','#3d0908'),'#542019',2);
  for(const [x,y] of [[135,510],[174,518],[214,528]])lamp(c,x,y,8,'#9d9006');
}

function motor(c) {
  glow(c,445,720,177,'#4c6b819f');
  const rim=radial(c,455,736,155,'#243445','#344f66','#2b4159','#213045');
  const points=[];
  for(let j=0;j<64;j++){
    const a=j*TAU/64, r=[133,132,129,132][j%4];
    points.push([445+Math.cos(a)*r,721+Math.sin(a)*r*.92]);
  }
  path(c,'M'+points.join('L')+'Z',rim);
  oval(c,445,720,91,84,radial(c,441,714,92,'#45a5ce','#377a9f','#314f65','#273441','#2c201a'),'#222c32',2);
  const random=rng(327);
  for(let i=0;i<13;i++){
    const a=i/13*TAU, pts=[];
    for(let r=92;r>26;r-=11){
      const u=a+(random()-.5)*.39;
      pts.push([445+Math.cos(u)*r,717+Math.sin(u)*r*.93]);
    }
    line(c,pts,'#14131c45',2);
  }
  glow(c,445,716,72,'#379ace7c');
  lamp(c,445,717,11,'#73180f');
}

function lightning(c,i,bright){
  const [top,bottom]=slingEdges[i];
  const side=i?655:235;
  const face=`M${top}L${bottom}L${side} 863Z`;
  path(c,face,'#130f1a','#170d13',17);
  c.save();c.clip(new Path2D(face));
  if(i){c.translate(890,0);c.scale(-1,1)}
  const branches=[
    [[229,770],[250,792],[277,816],[268,823],[257,831],[265,841],[237,862]],
    [[285,783],[274,809],[248,816],[258,833],[242,835],[231,849]],
    [[258,831],[282,834],[290,842],[303,845]],
    [[235,864],[259,868],[285,864],[306,868]],
    [[278,902],[276,879],[266,868]],
  ];
  for(const pts of branches){
    line(c,pts,'#34499163',18);
    line(c,pts,'#3858a466',11);
    line(c,pts,'#6793ed6c',7);
    line(c,pts,bright?'#ecffff':'#bad8fa7c',bright?4:2.5);
  }
  glow(c,259,832,bright?58:29,bright?'#efffff':'#80bcff');
  glow(c,263,831,bright?25:14,bright?'#fffaf8':'#bde3ffbe');
  c.restore();
  path(c,face,null,bright?'#ff7746':'#a42819',5);
  line(c,[top,bottom],bright?'#fff1b0':'#db3b21',2);
  screw(c,...top,6);screw(c,...bottom,7);
}

function dome(c,p,heat,green){
  c.save();c.translate(p.u,p.v);
  const scale=p.size/28*(1+heat*.08);
  c.scale(scale,scale);
  const blue=p.blue;
  const y=blue?-4:-6;
  oval(c,2,13,32,23,'#070815bb');
  oval(c,1,14,29,20,chrome(c,-25,0,58,0,true),'#cb9973',3);
  oval(c,0,10,24,20,linear(c,-23,0,24,0,'#80594b','#ede0c8','#fff6e9','#b09579'),'#603d30',3);
  oval(c,0,y+5,29,23,linear(c,-25,0,23,0,'#473837','#bb967f','#fcf6ed','#886f64','#3b261e'));
  oval(c,0,y,28,22,radial(c,-2,y,29,'#fff','#faf5ee','#c9b8a8'),'#e5ddce',1);
  for(let k=0;k<8;k++){
    c.save();c.translate(0,y);c.scale(1,.78);c.rotate(k*TAU/8);
    path(c,'M-12 -11Q-3 -14 0 -28Q4 -15 12 -11Z',blue?'#2a2547':'#c33914');
    path(c,'M-13 -18L-8 -25L-3 -21L-9 -15Z','#fffaeb');
    c.restore();
  }
  oval(c,0,y-3,13,12,'#f7e9cd','#c69e7c',1);
  oval(c,0,y-4,11,10,radial(c,1,y-5,12,green&&!blue?'#045925':'#0f246b',green&&!blue?'#092d17':'#080e3b'));
  oval(c,-4,y-11,4,2,'#ffffff63');
  if(heat>0){
    c.globalAlpha=heat;
    glow(c,0,y-2,32,blue?'#768fff':'#40ff96');
    oval(c,0,y,7,7,'#fffedc');
  }
  c.restore();
}

function bank(c,target,down,lit) {
  c.save();c.translate(target.u,target.v);c.rotate(target.angle);
  if(target.bank===3){
    box(c,-5,-4,11,25,'#251928','#d9d6d2',2);
    box(c,-2,0,4,15,'#65636a');
    if(!down)box(c,0,-14,10,29,linear(c,0,0,11,0,'#942019','#ff6352','#54180d'),'#6e2a36',2,3);
  }else{
    const h=down?4:target.bank===2?10:19;
    const w=target.bank===0?20:24;
    box(c,-w/2,-9,w,21,'#22190d','#624841',3);
    box(c,-w/2,10-h,w,h,linear(c,-11,0,12,0,'#b17702','#fff442','#efd724','#927403'),'#382017',1.6,2);
    line(c,[[-w/2,10-h],[w/2,10-h]],down?'#ab8251':'#fff9bc',3);
    if(lit)glow(c,0,0,25,'#fff469');
  }
  c.restore();
}

function lamps(c,g) {
  const t=g.time;
  if(t-g.lastRamp<.85){
    const [x,y]=g.rampMode==='right'?[623,409]:g.rampMode==='worm'?[263,268]:[270,540];
    glow(c,x,y,36,g.rampMode==='left'?'#ff4bea96':'#73ff81ba');
  }
  for(let i=0;i<16;i++){
    const a=i*TAU/16-Math.PI/2;
    const lit = (t-g.lastBump<.36 && i===Math.floor(g.score/250)%16)
      || (g.route && g.route.name!=='launch' && i===Math.floor(t*18)%16)
      || (g.mission && i<Math.round(g.progress*16/9));
    lamp(c,445+Math.cos(a)*112,722+Math.sin(a)*104,12,lit?'#f7cd07':'#0a216c',lit);
  }
  for(let i=0;i<9;i++){
    const a=i*TAU/9-Math.PI*.56;
    const lit=i<=g.progress;
    lamp(c,445+Math.cos(a)*74,718+Math.sin(a)*68,10,lit?'#ffac00':'#a4400a',lit);
  }
  for(let i=0;i<3;i++){
    const lit=g.lights[i]||t-g.lastBump<.75;
    lamp(c,lanes[i].u,i===1?177:183,8,lit?'#cedd17':'#655e0b',lit);
  }
  for(let i=0;i<2;i++){
    const lit=g.kickback===i;
    lamp(c,i?611:279,1006,13,lit?'#e82f08':'#4c170b',lit);
  }
}

function flipper(c,b) {
  const p=project(b), q=project(batEnd(b,b.angle));
  const len=Math.hypot(p.x-q.x,p.y-q.y);
  c.save();c.translate(p.x,p.y);c.scale(b.side,1);
  c.rotate(Math.atan2(q.y-p.y,Math.abs(q.x-p.x)));
  const shape=`M0 -15L${len} -8Q${len+12} 0 ${len} 9L0 15A15 15 0 0 1 0 -15Z`;
  c.translate(2,6);
  path(c,shape,'#66291f','#421919',3);
  c.translate(-2,-6);
  path(c,shape,linear(c,0,-14,0,14,'#fff0dc','#beb2a8','#ac9d91'),'#cb4a40',4);
  screw(c,-1,0,8);
  c.restore();
}

function plunger(c,pull) {
  c.save();c.translate(802,995);c.rotate(-.112);
  box(c,-18,2,40,71,'#331410','#561b0f',4);
  box(c,-4,0,9,66,chrome(c,-4,1,9,1));
  for(let i=0;i<10;i++){
    const y=11+pull*27+i*(5.2-pull*3);
    line(c,[[-8,y-1],[8,y+2]],chrome(c,-8,y,15,1),3);
  }
  box(c,-16,pull*27,32,9,chrome(c,-15,0,29,0),'#39211a',2);
  c.restore();
}

function pinball(c,game) {
  const {b}=game;
  const {x,y,scale}=project(b);
  const r=scale*R;
  if(Math.hypot(b.vx,b.vy)>950){
    for(const q of game.trail){
      oval(c,q.x,q.y,r*.88,r*.88,'#edeeff12');
    }
  }
  oval(c,x+3,y+6,r*1.3,r,radial(c,x+3,y+6,r*1.4,'#000e','#0007','#0000'));
  oval(c,x,y,r,r,radial(c,x+.4*r,y-.26*r,1.46*r,'#191826','#030719','#171725','#969caf','#e1e0dc','#4d5271'),'#69677c',1);
  oval(c,x-.37*r,y-.47*r,.31*r,.24*r,'#fffde9',null,1,-.4);
  oval(c,x+.36*r,y+.54*r,.27*r,.08*r,'#f6f2fe',null,1,-.52);
  game.trail.push({x,y});
  if(game.trail.length>2)game.trail.shift();
}

function xrayOverlay(c,g,wave) {
  c.save();
  // Darken playfield slightly so procedural physics vectors pop cleanly
  c.fillStyle='rgba(4,10,22,0.58)';
  c.fillRect(0,52,920,1028);
  // Subtle technical grid
  c.strokeStyle='rgba(0,240,255,0.08)';
  c.lineWidth=1;
  for(let gx=60;gx<900;gx+=48){c.beginPath();c.moveTo(gx,52);c.lineTo(gx,1080);c.stroke();}
  for(let gy=80;gy<1080;gy+=48){c.beginPath();c.moveTo(0,gy);c.lineTo(920,gy);c.stroke();}
  // Physics collider walls projected from logical 2D table space
  for(const w of walls){
    const a=project({x:w.x,y:w.y});
    const b=project({x:w.x+w.dx,y:w.y+w.dy});
    c.strokeStyle=w.kind==='sling'?'#ff6b2b':w.kind==='target'?'#ffe600':'#00f5ff';
    c.lineWidth=w.kind==='rail'?2.4:3.6;
    c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke();
  }
  // Bumper physics circles & impact rings
  bumpers.forEach((p,i)=>{
    const pt=project(p);
    const rr=p.r*pt.scale;
    const heat=clamp(1-(g.time-g.bumpTime[i])/.35,0,1);
    c.strokeStyle=heat>0?'#ffffff':'#38ff9c';
    c.lineWidth=heat>0?4:2.5;
    c.beginPath();c.arc(pt.x,pt.y,rr,0,TAU);c.stroke();
    if(heat>0){
      c.strokeStyle=`rgba(56,255,156,${heat})`;
      c.lineWidth=3;
      c.beginPath();c.arc(pt.x,pt.y,rr*(1+((1-heat)*1.1)),0,TAU);c.stroke();
    }
  });
  // Flipper sweep arcs & active collision capsules
  for(const b of g.bats){
    const p=project(b), q=project(batEnd(b,b.angle));
    const qRest=project(batEnd(b,b.rest)), qUp=project(batEnd(b,b.up));
    c.strokeStyle='rgba(255,90,210,0.45)';
    c.lineWidth=2;
    c.setLineDash([6,5]);
    c.beginPath();c.moveTo(p.x,p.y);c.lineTo(qRest.x,qRest.y);c.moveTo(p.x,p.y);c.lineTo(qUp.x,qUp.y);c.stroke();
    c.setLineDash([]);
    c.strokeStyle='#ff47d1';
    c.lineWidth=5;
    c.beginPath();c.moveTo(p.x,p.y);c.lineTo(q.x,q.y);c.stroke();
    c.fillStyle='#ffffff';
    c.beginPath();c.arc(p.x,p.y,5,0,TAU);c.fill();
  }
  // Ball collider & live velocity vector
  if(g.phase==='playing'||g.phase==='ready'){
    const bp=project(g.b);
    const br=bp.scale*R;
    const speed=Math.hypot(g.b.vx,g.b.vy);
    c.strokeStyle='#ffff40';
    c.lineWidth=3;
    c.beginPath();c.arc(bp.x,bp.y,br+3,0,TAU);c.stroke();
    if(speed>20){
      const vx=g.b.vx*0.09, vy=g.b.vy*0.09;
      c.strokeStyle='#ff3b6b';
      c.lineWidth=3.5;
      c.beginPath();c.moveTo(bp.x,bp.y);c.lineTo(bp.x+vx,bp.y+vy);c.stroke();
    }
    c.fillStyle='rgba(4,12,28,0.85)';
    c.fillRect(28,74,470,74);
    c.strokeStyle='#00f5ff';c.lineWidth=2;c.strokeRect(28,74,470,74);
    c.fillStyle='#00f5ff';c.font='bold 21px Menlo,monospace';
    c.fillText('X-RAY · PURE PROCEDURAL CODE',44,104);
    c.fillStyle='#c8f8ff';c.font='18px Menlo,monospace';
    c.fillText(`0 IMG · 0 WAV · 480Hz · v=${Math.round(speed)} u/s`,44,132);
  }
  // Live WebAudio Synthesizer Oscilloscope on right HUD bottom
  const ox=972, oy=874, ow=444, oh=142;
  c.fillStyle='rgba(5,12,24,0.92)';
  c.fillRect(ox,oy,ow,oh);
  c.strokeStyle='#00f5ff';c.lineWidth=2.5;c.strokeRect(ox,oy,ow,oh);
  c.fillStyle='#00f5ff';c.font='bold 18px Menlo,monospace';
  c.fillText('LIVE WEBAUDIO SYNTH WAVEFORM',ox+14,oy+26);
  c.strokeStyle='rgba(0,245,255,0.22)';c.lineWidth=1;
  c.beginPath();c.moveTo(ox+10,oy+84);c.lineTo(ox+ow-10,oy+84);c.stroke();
  if(wave&&wave.length){
    c.strokeStyle='#38ff9c';c.lineWidth=3;
    c.beginPath();
    for(let i=0;i<wave.length;i++){
      const x=ox+12+(i/(wave.length-1))*(ow-24);
      const y=oy+84+((wave[i]-128)/128)*48;
      if(i===0)c.moveTo(x,y);else c.lineTo(x,y);
    }
    c.stroke();
  }
  c.restore();
}

export function renderer(c) {
  c.lineJoin='round';c.lineCap='round';
  const tableArt=layer(900,1080,ctx=>{
    cabinet(ctx);
    orbit(ctx);
    pod(ctx);
    motor(ctx);
    lightning(ctx,0,false);
    lightning(ctx,1,false);
  });
  const panel=makePanel();
  const idleDomes=layer(550,720,ctx=>{
    bumpers.forEach(p=>dome(ctx,p,0,true));
  });
  return (g,wave)=>{
    box(c,0,0,1464,1080,'#000');
    c.save();
    const dt=g.time-g.lastNudge;
    if(dt<.22)c.translate(g.nudgeDirection*6*Math.sin(64*dt)*(1-dt/.22),0);
    c.drawImage(tableArt,0,0);
    for(let i=0;i<2;i++){
      if(g.time-g.slingTime[i]<.15)lightning(c,i,true);
      flipper(c,g.bats[i]);
    }
    plunger(c,g.pull);
    targets.forEach((t,i)=>bank(c,t,g.downUntil[i]>g.time,g.time-g.targetTime[i]<.16));
    c.drawImage(idleDomes,0,0);
    bumpers.forEach((p,i)=>{
      const heat=clamp(1-(g.time-g.bumpTime[i])/.24,0,1);
      if(heat>0)dome(c,p,heat,true);
    });
    lamps(c,g);
    if(g.phase==='playing'||g.phase==='ready')pinball(c,g);
    c.restore();
    panel(c,g);
    if(g.xray)xrayOverlay(c,g,wave);
  };
}
