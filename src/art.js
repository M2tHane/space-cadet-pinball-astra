// Shared Canvas paint tools. All textures, silhouettes and type are drawn at runtime.
export const TAU = 2*Math.PI;

export function rng(seed) {
  return () => {
    seed = (Math.imul(1664525,seed)+1013904223)>>>0;
    return seed/4294967296;
  };
}

export function layer(w,h,draw) {
  const canvas = document.createElement('canvas');
  canvas.width=w;
  canvas.height=h;
  const c=canvas.getContext('2d');
  c.lineJoin='round';
  c.lineCap='round';
  draw(c);
  return canvas;
}

function paint(c,shape,fill,outline,width) {
  if (fill) {
    c.fillStyle=fill;
    c.fill(shape);
  }
  if (outline) {
    c.lineWidth=width;
    c.strokeStyle=outline;
    c.stroke(shape);
  }
}

export function path(c,s,fill,outline,width=1) {
  paint(c, new Path2D(s), fill, outline, width);
}

export function line(c,points,color,width=1) {
  const p=new Path2D();
  p.moveTo(...points[0]);
  for (let i=1; i<points.length; i++) p.lineTo(...points[i]);
  c.strokeStyle=color;
  c.lineWidth=width;
  c.stroke(p);
}

export function oval(c,x,y,rx,ry,fill,stroke,width=1,angle=0) {
  const shape=new Path2D();
  shape.ellipse(x,y,rx,ry,angle,0,TAU);
  paint(c,shape,fill,stroke,width);
}

export function box(c,x,y,w,h,fill,stroke,width=1,r=0) {
  const shape=new Path2D();
  shape.roundRect(x,y,w,h,r);
  paint(c,shape,fill,stroke,width);
}

function stops(g,colors) {
  colors.forEach((col,i) => {
    if (typeof col === 'string') g.addColorStop(i/(colors.length-1),col);
    else g.addColorStop(col[0],col[1]);
  });
  return g;
}

export const linear=(c,x,y,u,v,...colors) => stops(c.createLinearGradient(x,y,u,v),colors);
export const radial=(c,x,y,r,...colors) => stops(c.createRadialGradient(x,y,0,x,y,r),colors);

export function glow(c,x,y,r,col,aspect=1) {
  c.save();
  c.translate(x,y);
  c.scale(1,aspect);
  oval(c,0,0,r,r,radial(c,0,0,r,col,col.slice(0,7)+'3d',col.slice(0,7)+'00'));
  c.restore();
}

export function stroke(c,d,...paints) {
  const shape=new Path2D(d);
  for (const [width,col] of paints) {
    c.lineWidth=width;
    c.strokeStyle=col;
    c.stroke(shape);
  }
}

export function screw(c,x,y,r=5) {
  oval(c,x+0.8,y+2,r+1,r,'#170f14bb');
  oval(c,x,y,r,r*0.87,linear(c,x-r,y-r,x+r,y+r,'#3d342f','#ddd9d3','#707073','#16151a','#948e89'));
  line(c,[[x-r*0.42,y+r*0.52],[x+r*0.5,y-r*0.34]],'#4038399c',r*0.3);
  oval(c,x-r*0.23,y-r*0.48,r*0.47,r*0.22,'#ffffffa1');
}

export function chrome(c,x,y,dx,dy,dark=false) {
  return dark ? linear(c,x,y,x+dx,y+dy,'#19181c','#a79f99','#3c3434','#110f15','#6c6059') :
    linear(c,x,y,x+dx,y+dy,'#645f60','#e6deda','#aba59e','#443e40','#938e89');
}

// Stipple a painted or hammered surface once when the cabinet layer is built.
export function texture(c, contour, x, y, w, h, count, colors, size = 2) {
  const random = rng(Math.round(x*537+y*47+w));
  c.save();
  c.clip(new Path2D(contour));
  for (let i=0; i<count; i++) {
    const r=.4+random()*size;
    c.fillStyle=colors[i%colors.length];
    c.fillRect(x+w*random(),y+h*random(),r,r*(.4+random()));
  }
  c.restore();
}
