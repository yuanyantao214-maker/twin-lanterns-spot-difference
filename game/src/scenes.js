// Twin Lanterns — scene art. Three hand-drawn canvas illustrations (cat cafe at dusk,
// starlit harbor, sakura garden). Each scene draws the same picture twice; v=0 is the
// left panel, v=1 the right, and exactly seven details branch on v. Panel space is
// 720x680. No images, no fonts, no network: every shape is vector code below.
'use strict';



function grad(c,x0,y0,x1,y1,stops){
  // Accepts [[pos,color],...], a plain [color,...] list (spread evenly),
  // or colors as trailing arguments — scene code uses all three spellings.
  if (typeof stops === 'string') stops = Array.prototype.slice.call(arguments, 5);
  const g = c.createLinearGradient(x0, y0, x1, y1);
  stops.forEach((s, i) => {
    if (Array.isArray(s)) g.addColorStop(s[0], s[1]);
    else g.addColorStop(stops.length === 1 ? 0 : i / (stops.length - 1), s);
  });
  return g;
}
function rr(c,x,y,w,h,r){
  c.beginPath();
  c.moveTo(x+r,y);
  c.arcTo(x+w,y,x+w,y+h,r);
  c.arcTo(x+w,y+h,x,y+h,r);
  c.arcTo(x,y+h,x,y,r);
  c.arcTo(x,y,x+w,y,r);
  c.closePath();
}
function circ(c,x,y,r,color){
  c.beginPath();
  c.arc(x,y,r,0,Math.PI*2);
  c.fillStyle=color;
  c.fill();
}
function ell(c,x,y,rx,ry,color){
  c.beginPath();
  c.ellipse(x,y,rx,ry,0,0,Math.PI*2);
  c.fillStyle=color;
  c.fill();
}
function tri(c,x1,y1,x2,y2,x3,y3,color){
  c.beginPath();
  c.moveTo(x1,y1);
  c.lineTo(x2,y2);
  c.lineTo(x3,y3);
  c.closePath();
  c.fillStyle=color;
  c.fill();
}
function line(c,x1,y1,x2,y2,color,w){
  c.beginPath();
  c.moveTo(x1,y1);
  c.lineTo(x2,y2);
  c.strokeStyle=color;
  c.lineWidth=w;
  c.lineCap='round';
  c.stroke();
}
function shadow(c,x,y,rx,ry){
  c.beginPath();
  c.ellipse(x,y,rx,ry,0,0,Math.PI*2);
  c.fillStyle='rgba(0,0,0,0.2)';
  c.fill();
}
function star(c,x,y,r,color){
  c.save();
  c.translate(x,y);
  c.rotate(Math.PI/4);
  c.beginPath();
  c.moveTo(0,-r);
  c.quadraticCurveTo(r*0.2,-r*0.2,r,0);
  c.quadraticCurveTo(r*0.2,r*0.2,0,r);
  c.quadraticCurveTo(-r*0.2,r*0.2,-r,0);
  c.quadraticCurveTo(-r*0.2,-r*0.2,0,-r);
  c.fillStyle=color;
  c.fill();
  c.restore();
}
function glow(c,x,y,r,color){
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,color);
  g.addColorStop(1,'rgba(255,255,255,0)');
  c.beginPath();
  c.arc(x,y,r,0,Math.PI*2);
  c.fillStyle=g;
  c.fill();
}
function cat(c,x,y,s,body,belly,opts={}){
  const o=opts||{};
  c.save();
  c.translate(x,y);
  c.scale(s,s);
  // tail
  c.beginPath();
  c.moveTo(-22,10);
  c.quadraticCurveTo(-40,-20,-20,-30);
  c.quadraticCurveTo(-10,-35,-15,-20);
  c.strokeStyle=body;
  c.lineWidth=8;
  c.lineCap='round';
  c.stroke();
  // body
  ell(c,0,-8,28,30,body);
  ell(c,0,2,20,18,belly);
  // front paws
  ell(c,-10,22,7,5,body);
  ell(c,10,22,7,5,body);
  // head
  circ(c,0,-38,20,body);
  // ears
  tri(c,-16,-52,-6,-58,-12,-42,body);
  tri(c,16,-52,6,-58,12,-42,body);
  tri(c,-13,-50,-8,-55,-11,-44,'#f2a0b0');
  tri(c,13,-50,8,-55,11,-44,'#f2a0b0');
  // eyes
  if(o.open){
    circ(c,-8,-40,3,'#2a1a1a');
    circ(c,8,-40,3,'#2a1a1a');
    circ(c,-7,-41,1,'white');
    circ(c,9,-41,1,'white');
  }else{
    c.beginPath();
    c.arc(-8,-40,4,0.2*Math.PI,0.8*Math.PI);
    c.strokeStyle='#2a1a1a';
    c.lineWidth=2;
    c.stroke();
    c.beginPath();
    c.arc(8,-40,4,0.2*Math.PI,0.8*Math.PI);
    c.stroke();
  }
  // nose
  tri(c,0,-35,3,-33,-3,-33,'#f29aa0');
  // mouth
  line(c,0,-33,0,-30,'#2a1a1a',1);
  line(c,0,-30,-4,-28,'#2a1a1a',1);
  line(c,0,-30,4,-28,'#2a1a1a',1);
  // whiskers
  line(c,-12,-36,-22,-38,'#2a1a1a',1);
  line(c,-12,-33,-22,-33,'#2a1a1a',1);
  line(c,12,-36,22,-38,'#2a1a1a',1);
  line(c,12,-33,22,-33,'#2a1a1a',1);
  // stripes
  if(o.stripes){
    for(let i=-1;i<=1;i++){
      line(c,i*6,-20,i*6,-5,'rgba(0,0,0,0.15)',3);
    }
  }
  // collar
  if(o.collar){
    line(c,-12,-18,12,-18,o.collar,4);
    circ(c,0,-16,3,'#e8c840');
  }
  // bow
  if(o.bow){
    tri(c,-6,-22,0,-18,-6,-14,o.bow);
    tri(c,6,-22,0,-18,6,-14,o.bow);
    circ(c,0,-18,2,o.bow);
  }
  c.restore();
}
function lantern(c,x,y,s,color){
  c.save();
  c.translate(x,y);
  c.scale(s,s);
  line(c,0,-55,0,-20,'#4a3a3a',2);
  // glow
  glow(c,0,-10,45,'rgba(255,200,100,0.3)');
  // top cap
  rr(c,-12,-20,24,5,2);
  c.fillStyle='#5a4a3a';
  c.fill();
  // body
  c.beginPath();
  c.ellipse(0,5,16,22,0,0,Math.PI*2);
  c.fillStyle=color;
  c.fill();
  // ribs
  for(let i=-1;i<=1;i++){
    line(c,i*8,-18,i*8,28,'rgba(0,0,0,0.15)',1);
  }
  // bottom cap
  rr(c,-8,22,16,4,2);
  c.fillStyle='#5a4a3a';
  c.fill();
  // tassel
  line(c,0,26,0,40,'#c84040',2);
  line(c,0,40,-4,46,'#c84040',2);
  line(c,0,40,4,46,'#c84040',2);
  c.restore();
}
function teacup(c,x,y,s,color){
  c.save();
  c.translate(x,y);
  c.scale(s,s);
  // steam
  c.beginPath();
  c.moveTo(-4,-20);
  c.quadraticCurveTo(-8,-28,-4,-36);
  c.quadraticCurveTo(0,-44,-4,-52);
  c.strokeStyle='rgba(255,255,255,0.6)';
  c.lineWidth=2;
  c.stroke();
  c.beginPath();
  c.moveTo(4,-18);
  c.quadraticCurveTo(0,-26,4,-34);
  c.quadraticCurveTo(8,-42,4,-48);
  c.stroke();
  // saucer
  ell(c,0,14,20,5,'#d8c8b0');
  ell(c,0,14,16,4,'#c8b8a0');
  // body
  c.beginPath();
  c.moveTo(-12,0);
  c.lineTo(-14,14);
  c.lineTo(14,14);
  c.lineTo(12,0);
  c.closePath();
  c.fillStyle=color;
  c.fill();
  // rim
  ell(c,0,0,12,4,color);
  ell(c,0,0,12,4,'rgba(255,255,255,0.3)');
  // handle
  c.beginPath();
  c.arc(14,6,7,-Math.PI/2,Math.PI/2);
  c.strokeStyle=color;
  c.lineWidth=3;
  c.stroke();
  c.restore();
}
function plant(c,x,y,s,potColor,flowerColorOrNull){
  c.save();
  c.translate(x,y);
  c.scale(s,s);
  // pot
  c.beginPath();
  c.moveTo(-14,-20);
  c.lineTo(-10,0);
  c.lineTo(10,0);
  c.lineTo(14,-20);
  c.closePath();
  c.fillStyle=potColor;
  c.fill();
  rr(c,-16,-22,32,4,2);
  c.fillStyle=potColor;
  c.fill();
  // soil
  ell(c,0,-20,14,4,'#4a3a2a');
  // leaves
  for(let i=0;i<5;i++){
    const a=i*1.2+0.3;
    const lx=Math.cos(a)*12;
    const ly=Math.sin(a)*12-25;
    c.beginPath();
    c.ellipse(lx,ly,8,4,a,0,Math.PI*2);
    c.fillStyle='#4a8a3a';
    c.fill();
  }
  // center leaves
  ell(c,0,-30,4,8,'#5a9a4a');
  // flowers
  if(flowerColorOrNull){
    for(let i=0;i<3;i++){
      const fx=[-8,0,8][i];
      const fy=[-30,-36,-30][i];
      circ(c,fx,fy,4,flowerColorOrNull);
      circ(c,fx,fy,2,'#e8c840');
    }
  }
  c.restore();
}
function bookRow(c,x,y,n){
  const colors=['#c84040','#4068c8','#4a9a4a','#c8a040','#a040a8','#e87840'];
  const heights=[30,24,32,20,28,26];
  const widths=[12,10,14,11,12,10];
  for(let i=0;i<n;i++){
    const idx=i%6;
    const bx=x+i*15;
    const bh=heights[idx];
    const bw=widths[idx];
    rr(c,bx,y-bh,bw,bh,2);
    c.fillStyle=colors[idx];
    c.fill();
    line(c,bx+2,y-bh+4,bx+2,y-2,'rgba(255,255,255,0.3)',1);
  }
}




// ---- Level 1: The Cat Cafe at Dusk -------------------------------------
// Seven differences: moon phase, lantern colour, hero cat's bow, clock
// hands, cookie jar, cake cherry, windowsill flowers.
function drawCafe(c, v, t) {
  // wall + diamond wallpaper + wainscot
  c.fillStyle = grad(c, 0, 0, 0, 680, [[0, '#4b2e57'], [0.7, '#3c2447'], [1, '#2e1b38']]);
  c.fillRect(0, 0, 720, 680);
  c.fillStyle = 'rgba(255,214,170,0.07)';
  for (let y = 26; y < 500; y += 44)
    for (let x = 22 + ((y / 44 | 0) % 2) * 22; x < 720; x += 44) {
      c.save(); c.translate(x, y); c.rotate(Math.PI / 4); c.fillRect(-4, -4, 8, 8); c.restore();
    }
  c.fillStyle = '#2a1833'; c.fillRect(0, 492, 720, 14);
  // floor planks + rug
  c.fillStyle = grad(c, 0, 650, 0, 680, [[0, '#7a4b2c'], [1, '#5d3720']]);
  c.fillRect(0, 650, 720, 30);
  for (let x = -40; x < 760; x += 72) line(c, x, 680, x + 26, 650, 'rgba(0,0,0,0.25)', 2);
  ell(c, 330, 668, 230, 17, '#a83e4e');
  ell(c, 330, 668, 196, 12, '#c2545f');
  ell(c, 330, 668, 150, 8, '#a83e4e');

  // arched window with night sky
  c.save();
  c.beginPath();
  c.moveTo(62, 432); c.lineTo(62, 150); c.quadraticCurveTo(62, 62, 192, 62);
  c.quadraticCurveTo(322, 62, 322, 150); c.lineTo(322, 432); c.closePath();
  c.clip();
  c.fillStyle = grad(c, 0, 60, 0, 432, [[0, '#131c3f'], [0.65, '#24305e'], [1, '#3a3a6e']]);
  c.fillRect(62, 62, 260, 370);
  for (let i = 0; i < 46; i++) {
    const sx = 74 + (i * 67) % 236, sy = 80 + (i * 41) % 240;
    const tw = 0.45 + 0.55 * Math.abs(Math.sin(t * 1.3 + i * 2.1));
    circ(c, sx, sy, i % 5 === 0 ? 2.2 : 1.3, 'rgba(255,244,214,' + tw.toFixed(2) + ')');
  }
  // moon (difference 1: full vs crescent) centre (238,148)
  glow(c, 238, 148, 74, 'rgba(255,236,190,0.55)');
  circ(c, 238, 148, 34, '#f7ead0');
  circ(c, 226, 136, 7, '#e6d3ae'); circ(c, 250, 160, 5, '#e6d3ae'); circ(c, 244, 132, 4, '#e6d3ae');
  if (v === 1) circ(c, 256, 140, 30, '#1a2450');
  // rooftops silhouette with lit windows
  c.fillStyle = '#1b1f42';
  c.beginPath();
  c.moveTo(62, 432); c.lineTo(62, 368); c.lineTo(110, 336); c.lineTo(158, 368);
  c.lineTo(196, 344); c.lineTo(238, 372); c.lineTo(278, 348); c.lineTo(322, 376);
  c.lineTo(322, 432); c.closePath(); c.fill();
  c.fillStyle = '#ffd98a';
  [[92, 392], [128, 404], [172, 388], [214, 402], [258, 390], [296, 404], [110, 416], [236, 418]]
    .forEach(p => c.fillRect(p[0], p[1], 9, 12));
  c.restore();
  // window frame, mullions, curtains, sill
  c.strokeStyle = '#6b4226'; c.lineWidth = 10;
  c.beginPath();
  c.moveTo(62, 432); c.lineTo(62, 150); c.quadraticCurveTo(62, 62, 192, 62);
  c.quadraticCurveTo(322, 62, 322, 150); c.lineTo(322, 432); c.stroke();
  line(c, 192, 66, 192, 432, '#6b4226', 7);
  line(c, 62, 262, 322, 262, '#6b4226', 7);
  for (const s of [0, 1]) {
    const x = s ? 322 : 62, dir = s ? -1 : 1;
    c.fillStyle = '#b84a63';
    c.beginPath();
    c.moveTo(x, 78);
    c.quadraticCurveTo(x + dir * 44, 200, x + dir * 30, 330);
    c.quadraticCurveTo(x + dir * 22, 400, x + dir * 34, 432);
    c.lineTo(x, 432); c.closePath(); c.fill();
    c.fillStyle = 'rgba(0,0,0,0.18)';
    c.beginPath();
    c.moveTo(x + dir * 14, 90);
    c.quadraticCurveTo(x + dir * 34, 210, x + dir * 20, 340);
    c.lineTo(x + dir * 10, 340);
    c.quadraticCurveTo(x + dir * 20, 210, x + dir * 6, 90);
    c.closePath(); c.fill();
    circ(c, x + dir * 30, 336, 7, '#f5c86b'); // tieback
  }
  rr(c, 48, 428, 288, 16, 6); c.fillStyle = '#7a4b2c'; c.fill();
  cat(c, 128, 414, 1.05, '#e08a4c', '#f7e3c8', { open: true, stripes: true });
  plant(c, 212, 430, 0.95, '#3f7f7a', v === 0 ? '#ff8fab' : '#ffd166'); // diff 7 flowers

  // string lights across the top
  c.strokeStyle = 'rgba(20,10,26,0.8)'; c.lineWidth = 2.4;
  c.beginPath(); c.moveTo(0, 26); c.quadraticCurveTo(360, 92, 720, 20); c.stroke();
  const bulbCols = ['#ffd98a', '#ff9d8a', '#8fe3d4', '#ffb3c9'];
  for (let i = 0; i < 15; i++) {
    const k = i / 14, bx = k * 720;
    const by = (1 - k) * (1 - k) * 26 + 2 * (1 - k) * k * 92 + k * k * 20;
    glow(c, bx, by + 13, 21, 'rgba(255,217,138,0.5)');
    circ(c, bx, by + 13, 6.5, bulbCols[i % 4]);
    circ(c, bx - 2, by + 10, 2, 'rgba(255,255,255,0.85)');
  }

  // framed pictures + hanging lanterns
  for (const [fx, fy, fw, fh] of [[356, 96, 64, 80], [640, 300, 56, 70]]) {
    rr(c, fx, fy, fw, fh, 5); c.fillStyle = '#8a5a30'; c.fill();
    rr(c, fx + 6, fy + 6, fw - 12, fh - 12, 3); c.fillStyle = '#f3e2c2'; c.fill();
  }
  cat(c, 388, 158, 0.62, '#5b4a68', '#e8dcc8', { open: true });
  star(c, 668, 330, 13, '#e8a13c');
  circ(c, 668, 352, 8, '#b84a63');
  lantern(c, 372, 252, 1.05, v === 0 ? '#e4572e' : '#2a9d8f'); // diff 2 lantern
  lantern(c, 668, 96, 0.8, '#f2b544');

  // shelves right: books, jars, teapot, cups, plant
  for (const sy of [222, 330]) {
    rr(c, 428, sy, 264, 11, 4); c.fillStyle = '#7a4b2c'; c.fill();
    tri(c, 442, sy + 11, 442, sy + 30, 460, sy + 11, '#5d3720');
    tri(c, 678, sy + 11, 678, sy + 30, 660, sy + 11, '#5d3720');
  }
  bookRow(c, 440, 222, 7);
  // cookie jar (difference 5: full vs empty) centre (560,190)
  rr(c, 534, 164, 52, 58, 12); c.fillStyle = 'rgba(196,228,232,0.5)'; c.fill();
  c.strokeStyle = 'rgba(230,245,248,0.8)'; c.lineWidth = 2.4; c.stroke();
  if (v === 0) for (const [cx, cy] of [[548, 206], [568, 210], [558, 192], [546, 184], [572, 190]]) {
    circ(c, cx, cy, 10, '#c98a4b');
    circ(c, cx - 3, cy - 2, 1.8, '#5d3720'); circ(c, cx + 4, cy + 3, 1.8, '#5d3720');
  }
  rr(c, 530, 154, 60, 13, 6); c.fillStyle = '#b84a63'; c.fill();
  circ(c, 560, 150, 6, '#8a3448');
  plant(c, 626, 222, 0.8, '#b84a63', '#ff8fab');
  teacup(c, 668, 214, 0.85, '#3f7f7a');
  // lower shelf: bowls, jars, small teapot
  for (let i = 0; i < 3; i++) {
    c.beginPath(); c.arc(462, 330 - i * 13, 24 - i * 3, 0, Math.PI); c.closePath();
    c.fillStyle = ['#e4572e', '#f2b544', '#2a9d8f'][i]; c.fill();
  }
  for (const [jx, col] of [[520, '#ff9d8a'], [556, '#8fe3d4'], [592, '#ffd166']]) {
    rr(c, jx, 292, 30, 38, 8); c.fillStyle = col; c.fill();
    rr(c, jx - 2, 284, 34, 10, 5); c.fillStyle = '#6b4226'; c.fill();
    circ(c, jx + 15, 311, 6, 'rgba(255,255,255,0.55)');
  }
  bookRow(c, 634, 330, 4);

  // clock (difference 4: 7:00 vs 9:30) centre (596,118)
  glow(c, 596, 118, 52, 'rgba(255,236,190,0.35)');
  circ(c, 596, 118, 37, '#f7ead0');
  c.beginPath(); c.arc(596, 118, 37, 0, Math.PI * 2);
  c.strokeStyle = '#8a5a30'; c.lineWidth = 6; c.stroke();
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    line(c, 596 + Math.sin(a) * 29, 118 - Math.cos(a) * 29,
         596 + Math.sin(a) * 33, 118 - Math.cos(a) * 33, '#6b4226', 2.4);
  }
  const hourA = (v === 0 ? 7 : 9.5) * Math.PI / 6, minA = (v === 0 ? 0 : 6) * Math.PI / 6;
  line(c, 596, 118, 596 + Math.sin(hourA) * 19, 118 - Math.cos(hourA) * 19, '#3c2447', 5);
  line(c, 596, 118, 596 + Math.sin(minA) * 27, 118 - Math.cos(minA) * 27, '#3c2447', 3.4);
  circ(c, 596, 118, 4, '#e4572e');

  // menu chalkboard
  rr(c, 428, 366, 118, 112, 8); c.fillStyle = '#274435'; c.fill();
  c.strokeStyle = '#8a5a30'; c.lineWidth = 5; c.stroke();
  text2(c, 'MENU', 487, 390, 19, '#f7ead0');
  for (let i = 0; i < 4; i++) {
    line(c, 444, 412 + i * 16, 498, 412 + i * 16, 'rgba(247,234,208,0.75)', 3);
    circ(c, 522, 412 + i * 16, 4, '#ffd98a');
  }
  cat(c, 612, 466, 0.78, '#8a7a96', '#e8dcc8', { collar: '#e4572e' });
  plant(c, 672, 480, 1.0, '#3f7f7a', null);

  // pendant lamps over the counter
  for (const px of [196, 520]) {
    line(c, px, 0, px, 44, 'rgba(20,10,26,0.85)', 3);
    glow(c, px, 78, 54, 'rgba(255,217,138,0.38)');
    c.beginPath();
    c.moveTo(px - 26, 72); c.lineTo(px + 26, 72); c.lineTo(px + 13, 44); c.lineTo(px - 13, 44);
    c.closePath(); c.fillStyle = '#2a9d8f'; c.fill();
    c.fillStyle = '#238276'; c.fillRect(px - 26, 68, 52, 5);
    circ(c, px, 78, 8, '#ffe9b8');
  }

  // counter
  rr(c, 36, 502, 648, 20, 8); c.fillStyle = '#f0dcbc'; c.fill();
  c.fillStyle = grad(c, 0, 522, 0, 652, [[0, '#8a5a30'], [1, '#6b4226']]);
  c.fillRect(48, 522, 624, 130);
  for (let i = 0; i < 6; i++) {
    rr(c, 66 + i * 104, 540, 84, 94, 8);
    c.strokeStyle = 'rgba(0,0,0,0.28)'; c.lineWidth = 3; c.stroke();
    circ(c, 108 + i * 104, 587, 5, '#f5c86b');
  }
  // teapot with steam hearts
  shadow(c, 168, 504, 52, 8);
  ell(c, 168, 472, 44, 34, '#2a9d8f');
  ell(c, 168, 486, 44, 20, '#238276');
  tri(c, 128, 462, 104, 442, 132, 446, '#2a9d8f');
  c.beginPath(); c.arc(216, 468, 17, -1.1, 1.1); c.strokeStyle = '#2a9d8f'; c.lineWidth = 8; c.stroke();
  ell(c, 168, 440, 20, 8, '#238276'); circ(c, 168, 432, 6, '#f5c86b');
  c.strokeStyle = 'rgba(255,244,224,0.75)'; c.lineWidth = 3; c.lineCap = 'round';
  for (const sx of [152, 172, 190]) {
    c.beginPath(); c.moveTo(sx, 424);
    c.quadraticCurveTo(sx - 7, 408, sx, 394);
    c.quadraticCurveTo(sx + 7, 382, sx, 368); c.stroke();
  }
  // cake stand (difference 6: cherry vs mint) cherry centre (302,414)
  shadow(c, 302, 504, 48, 7);
  line(c, 302, 502, 302, 472, '#c9a86a', 7);
  ell(c, 302, 472, 52, 9, '#e8d9b8');
  rr(c, 258, 438, 88, 32, 9); c.fillStyle = '#f7c8d3'; c.fill();
  rr(c, 266, 416, 72, 26, 9); c.fillStyle = '#fff0f3'; c.fill();
  for (let i = 0; i < 6; i++) circ(c, 272 + i * 12, 442, 5, '#fff0f3');
  if (v === 0) {
    circ(c, 302, 408, 10, '#d90429');
    circ(c, 298, 404, 3.4, 'rgba(255,255,255,0.8)');
    c.beginPath(); c.moveTo(302, 400); c.quadraticCurveTo(312, 388, 322, 390);
    c.strokeStyle = '#3d7a44'; c.lineWidth = 3; c.stroke();
  } else {
    ell(c, 294, 410, 12, 6, '#3fae6a'); ell(c, 312, 410, 12, 6, '#2f9455');
  }
  teacup(c, 398, 496, 1.05, '#e4572e');
  teacup(c, 452, 496, 1.05, '#3f7f7a');
  // hero cat with bow (difference 3) bow centre (556,470)
  shadow(c, 556, 506, 46, 8);
  cat(c, 556, 494, 1.35, '#f3e5cf', '#fff8ec', { open: true, bow: v === 0 ? '#ff5d8f' : '#4cc9f0' });
  // tip jar
  rr(c, 632, 452, 40, 50, 9); c.fillStyle = 'rgba(196,228,232,0.45)'; c.fill();
  c.strokeStyle = 'rgba(230,245,248,0.8)'; c.lineWidth = 2.2; c.stroke();
  for (const [cx, cy] of [[644, 490], [660, 492], [652, 478]]) circ(c, cx, cy, 7, '#f5c86b');
  rr(c, 628, 444, 48, 11, 5); c.fillStyle = '#8a5a30'; c.fill();

  // floor props: yarn basket + grey cat on rug
  rr(c, 58, 624, 66, 42, 8); c.fillStyle = '#a8743c'; c.fill();
  for (let i = 0; i < 3; i++) line(c, 62, 636 + i * 11, 120, 636 + i * 11, 'rgba(0,0,0,0.22)', 2.4);
  circ(c, 78, 622, 15, '#ff8fab'); circ(c, 102, 618, 15, '#8fe3d4'); circ(c, 90, 606, 14, '#ffd166');
  cat(c, 330, 652, 0.92, '#7d7488', '#e8dcc8', { collar: '#e4572e' });
  plant(c, 656, 664, 1.1, '#b84a63', '#ff8fab');
}
function text2(c, str, x, y, size, color) {
  c.fillStyle = color;
  c.font = '800 ' + size + 'px "Avenir Next", "Segoe UI", system-ui, sans-serif';
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText(str, x, y);
}
const CAFE_DIFFS = [
  { x: 238, y: 148, r: 46, label: 'the moon' },
  { x: 372, y: 252, r: 44, label: 'the lantern' },
  { x: 556, y: 470, r: 42, label: "the cat's bow" },
  { x: 596, y: 118, r: 44, label: 'the clock' },
  { x: 560, y: 192, r: 44, label: 'the cookie jar' },
  { x: 302, y: 412, r: 42, label: 'the cake top' },
  { x: 212, y: 402, r: 42, label: 'the sill flowers' },
];

// ---- Level 2: Starlit Harbor -------------------------------------------
// Seven differences: lighthouse stripes, sail emblem, one dark window, a
// missing gull, a bunting flag, the rowboat lantern, the pier cat's bell.
function drawHarbor(c, v, t) {
  c.fillStyle = grad(c, 0, 0, 0, 460, [[0, '#141b3d'], [0.6, '#1e2a55'], [1, '#2c4470']]);
  c.fillRect(0, 0, 720, 460);
  for (let i = 0; i < 110; i++) {
    const sx = (i * 89) % 720, sy = (i * 53) % 330;
    const tw = 0.35 + 0.65 * Math.abs(Math.sin(t * 1.1 + i * 1.9));
    circ(c, sx, sy, i % 7 === 0 ? 2.1 : 1.2, 'rgba(255,244,214,' + tw.toFixed(2) + ')');
  }
  // moon, same in both pictures
  glow(c, 112, 104, 92, 'rgba(255,236,190,0.5)');
  circ(c, 112, 104, 40, '#f7ead0');
  circ(c, 98, 90, 8, '#e6d3ae'); circ(c, 126, 118, 6, '#e6d3ae'); circ(c, 120, 84, 4.5, '#e6d3ae');
  for (const [cx, cy, s] of [[300, 84, 1], [520, 60, 0.8], [640, 128, 0.7], [210, 160, 0.6]]) {
    c.fillStyle = 'rgba(70,80,130,0.55)';
    ell(c, cx, cy, 58 * s, 15 * s, 'rgba(70,80,130,0.55)');
    ell(c, cx + 34 * s, cy + 6 * s, 42 * s, 12 * s, 'rgba(70,80,130,0.45)');
    ell(c, cx - 38 * s, cy + 7 * s, 38 * s, 11 * s, 'rgba(70,80,130,0.4)');
  }
  // seagulls (difference 4: the middle gull is missing in picture B)
  const gull = (x, y, s) => {
    c.strokeStyle = 'rgba(240,244,255,0.9)'; c.lineWidth = 2.6; c.lineCap = 'round';
    c.beginPath(); c.arc(x - 9 * s, y, 9 * s, Math.PI * 1.15, Math.PI * 1.95); c.stroke();
    c.beginPath(); c.arc(x + 9 * s, y, 9 * s, Math.PI * 1.05, Math.PI * 1.85); c.stroke();
  };
  gull(252, 128, 1);
  if (v === 0) gull(330, 104, 1.15);
  gull(408, 142, 0.9);
  gull(472, 96, 0.75);
  // distant hills
  c.fillStyle = '#1d2c4e';
  c.beginPath();
  c.moveTo(0, 460); c.quadraticCurveTo(140, 356, 300, 420);
  c.quadraticCurveTo(460, 356, 720, 428); c.lineTo(720, 460); c.closePath(); c.fill();

  // harbor houses
  const houses = [
    { x: 28, w: 78, h: 196, col: '#c2545f', roof: '#7a3049' },
    { x: 112, w: 78, h: 228, col: '#2a7f8f', roof: '#1d4e5e' },
    { x: 196, w: 78, h: 206, col: '#d9a441', roof: '#8a5a20' },
    { x: 280, w: 78, h: 238, col: '#5b7fb8', roof: '#33477a' },
    { x: 364, w: 72, h: 192, col: '#9b6bb5', roof: '#5e3d75' },
  ];
  houses.forEach((hs, hi) => {
    const top = 448 - hs.h;
    c.fillStyle = hs.col; c.fillRect(hs.x, top + 34, hs.w, hs.h - 34);
    c.fillStyle = 'rgba(0,0,0,0.14)'; c.fillRect(hs.x + hs.w - 14, top + 34, 14, hs.h - 34);
    tri(c, hs.x - 7, top + 38, hs.x + hs.w + 7, top + 38, hs.x + hs.w / 2, top, hs.roof);
    rr(c, hs.x + hs.w - 24, top + 2, 13, 30, 3); c.fillStyle = '#6b4a3a'; c.fill();
    // chimney smoke curls
    c.strokeStyle = 'rgba(230,236,255,0.5)'; c.lineWidth = 3.4; c.lineCap = 'round';
    c.beginPath();
    c.moveTo(hs.x + hs.w - 17, top - 4);
    c.quadraticCurveTo(hs.x + hs.w - 26, top - 20, hs.x + hs.w - 14, top - 32);
    c.stroke();
    // windows: two columns, rows down the facade
    for (let row = 0; row < 3; row++) for (let colI = 0; colI < 2; colI++) {
      const wx = hs.x + 13 + colI * 34, wy = top + 56 + row * 52;
      if (wy > 408) continue;
      const dark = v === 1 && hi === 2 && row === 0 && colI === 1; // diff 3 window
      rr(c, wx, wy, 22, 30, 4);
      c.fillStyle = dark ? '#232c47' : '#ffd98a'; c.fill();
      if (!dark) glow(c, wx + 11, wy + 15, 17, 'rgba(255,205,110,0.28)');
      c.strokeStyle = 'rgba(30,20,40,0.55)'; c.lineWidth = 2; c.stroke();
      line(c, wx + 11, wy, wx + 11, wy + 30, 'rgba(30,20,40,0.45)', 2);
      line(c, wx, wy + 15, wx + 22, wy + 15, 'rgba(30,20,40,0.45)', 2);
    }
    // door + wreath + step lantern
    rr(c, hs.x + hs.w / 2 - 13, 448 - 52, 26, 52, 10);
    c.fillStyle = '#3a2a4a'; c.fill();
    c.beginPath(); c.arc(hs.x + hs.w / 2, 448 - 38, 8, 0, Math.PI * 2);
    c.strokeStyle = '#3fae6a'; c.lineWidth = 4; c.stroke();
    circ(c, hs.x + hs.w / 2, 448 - 30, 3, '#e4572e');
    lantern(c, hs.x + hs.w - 8, 424, 0.55, '#f2b544');
  });
  // string lights between rooftops
  c.strokeStyle = 'rgba(15,18,40,0.8)'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(40, 268); c.quadraticCurveTo(240, 318, 430, 272); c.stroke();
  for (let i = 0; i < 13; i++) {
    const k = i / 12;
    const bx = (1 - k) * (1 - k) * 40 + 2 * (1 - k) * k * 240 + k * k * 430;
    const by = (1 - k) * (1 - k) * 268 + 2 * (1 - k) * k * 318 + k * k * 272;
    glow(c, bx, by + 8, 15, 'rgba(255,217,138,0.5)');
    circ(c, bx, by + 8, 4.6, ['#ffd98a', '#ff9d8a', '#8fe3d4'][i % 3]);
  }

  // lighthouse (difference 1: stripe colour) centre (604,300)
  const stripe = v === 0 ? '#e4572e' : '#2a9d8f';
  glow(c, 604, 148, 84, 'rgba(255,230,160,0.55)');
  // beam sweeping left
  const beamA = Math.sin(t * 0.45) * 0.16;
  c.save(); c.translate(604, 148); c.rotate(beamA);
  const beam = c.createLinearGradient(0, 0, -330, 0);
  beam.addColorStop(0, 'rgba(255,240,190,0.4)'); beam.addColorStop(1, 'rgba(255,240,190,0)');
  c.fillStyle = beam;
  c.beginPath(); c.moveTo(0, -7); c.lineTo(-330, -52); c.lineTo(-330, 44); c.lineTo(0, 7);
  c.closePath(); c.fill();
  c.restore();
  c.save();
  c.beginPath();
  c.moveTo(572, 452); c.lineTo(582, 196); c.lineTo(626, 196); c.lineTo(636, 452);
  c.closePath(); c.clip();
  c.fillStyle = '#f4ead8'; c.fillRect(566, 190, 76, 266);
  c.fillStyle = stripe;
  c.fillRect(566, 222, 76, 44); c.fillRect(566, 310, 76, 48); c.fillRect(566, 402, 76, 50);
  c.fillStyle = 'rgba(0,0,0,0.13)'; c.fillRect(616, 190, 20, 266);
  c.restore();
  c.strokeStyle = 'rgba(30,20,40,0.35)'; c.lineWidth = 2.4;
  c.beginPath();
  c.moveTo(572, 452); c.lineTo(582, 196); c.lineTo(626, 196); c.lineTo(636, 452);
  c.stroke();
  rr(c, 592, 402, 24, 50, 10); c.fillStyle = '#3a2a4a'; c.fill();
  circ(c, 604, 282, 9, '#ffd98a');
  c.beginPath(); c.arc(604, 282, 9, 0, Math.PI * 2);
  c.strokeStyle = '#3a2a4a'; c.lineWidth = 3; c.stroke();
  // gallery + lamp room + cap
  rr(c, 570, 184, 68, 13, 4); c.fillStyle = '#33415e'; c.fill();
  for (let i = 0; i < 7; i++) line(c, 576 + i * 10, 184, 576 + i * 10, 168, '#33415e', 2.6);
  line(c, 572, 168, 636, 168, '#33415e', 3);
  rr(c, 586, 134, 36, 36, 5); c.fillStyle = '#ffe9a8'; c.fill();
  c.strokeStyle = '#33415e'; c.lineWidth = 3.4; c.stroke();
  line(c, 604, 134, 604, 170, '#33415e', 3);
  tri(c, 580, 136, 628, 136, 604, 106, '#7a3049');
  circ(c, 604, 104, 5, '#f5c86b');
  // keeper cottage + rocks
  rr(c, 478, 404, 62, 48, 4); c.fillStyle = '#e8dcc8'; c.fill();
  tri(c, 470, 406, 548, 406, 509, 374, '#7a3049');
  rr(c, 496, 420, 18, 20, 3); c.fillStyle = '#ffd98a'; c.fill();
  rr(c, 520, 418, 15, 34, 6); c.fillStyle = '#3a2a4a'; c.fill();
  c.fillStyle = '#3d4a68';
  ell(c, 604, 462, 74, 22, '#3d4a68');
  ell(c, 556, 470, 40, 15, '#33415e');
  ell(c, 652, 470, 38, 14, '#33415e');
  lantern(c, 552, 430, 0.6, '#f2b544');

  // sea
  c.fillStyle = grad(c, 0, 448, 0, 680, [[0, '#1d4e66'], [0.5, '#173d59'], [1, '#102a44']]);
  c.fillRect(0, 448, 720, 232);
  // moon reflection shimmer
  for (let i = 0; i < 16; i++) {
    const ry = 462 + i * 13, rw = 14 + (i % 5) * 9 + Math.sin(t * 2 + i) * 4;
    rr(c, 112 - rw / 2 + Math.sin(i * 2.7) * 9, ry, rw, 4.4, 2.2);
    c.fillStyle = 'rgba(247,234,208,' + (0.5 - i * 0.024).toFixed(2) + ')'; c.fill();
  }
  // house-light reflections
  for (const hx of [67, 151, 235, 319, 400]) for (let i = 0; i < 7; i++) {
    const ry = 458 + i * 15, rw = 9 + (i % 3) * 6;
    rr(c, hx - rw / 2 + Math.sin(i * 3.1 + hx) * 5, ry, rw, 3.6, 1.8);
    c.fillStyle = 'rgba(255,205,110,' + (0.34 - i * 0.04).toFixed(2) + ')'; c.fill();
  }
  // wave sparkles
  c.strokeStyle = 'rgba(190,230,240,0.35)'; c.lineWidth = 2.2; c.lineCap = 'round';
  for (let i = 0; i < 44; i++) {
    const wx = (i * 113) % 700 + 10, wy = 466 + (i * 37) % 196;
    c.beginPath(); c.arc(wx, wy, 7 + (i % 4) * 2.4, Math.PI * 1.12, Math.PI * 1.88); c.stroke();
  }

  // pier with bunting, crates, cat
  c.fillStyle = '#5d4230'; c.fillRect(0, 476, 438, 15);
  c.fillStyle = '#4a3325'; c.fillRect(0, 491, 438, 7);
  for (let x = 18; x < 438; x += 52) c.fillRect(x, 491, 11, 52);
  for (let x = 6; x < 438; x += 36) line(c, x, 476, x, 491, 'rgba(0,0,0,0.3)', 2);
  for (const [cx, cy, s] of [[52, 448, 30], [86, 456, 24], [66, 424, 24]]) {
    rr(c, cx - s / 2, cy - s / 2, s, s, 3); c.fillStyle = '#a8743c'; c.fill();
    c.strokeStyle = 'rgba(0,0,0,0.3)'; c.lineWidth = 2.2; c.stroke();
    line(c, cx - s / 2, cy - s / 2, cx + s / 2, cy + s / 2, 'rgba(0,0,0,0.22)', 2);
    line(c, cx + s / 2, cy - s / 2, cx - s / 2, cy + s / 2, 'rgba(0,0,0,0.22)', 2);
  }
  ell(c, 128, 462, 17, 15, '#8a5a30');
  c.beginPath(); c.ellipse(128, 462, 17, 15, 0, 0, Math.PI * 2);
  c.strokeStyle = 'rgba(0,0,0,0.3)'; c.lineWidth = 2.4; c.stroke();
  line(c, 112, 456, 144, 456, 'rgba(0,0,0,0.3)', 2.4);
  line(c, 112, 468, 144, 468, 'rgba(0,0,0,0.3)', 2.4);
  // bunting poles + flags (difference 5: one flag colour) centre (212,424)
  line(c, 168, 476, 168, 396, '#4a3325', 5);
  line(c, 300, 476, 300, 396, '#4a3325', 5);
  c.strokeStyle = 'rgba(240,244,255,0.75)'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(168, 398); c.quadraticCurveTo(234, 434, 300, 398); c.stroke();
  const flagCols = ['#e4572e', '#f2b544', '#2a9d8f', '#ff8fab', '#5b7fb8', '#f2b544', '#e4572e'];
  for (let i = 0; i < 7; i++) {
    const k = (i + 0.5) / 7;
    const fx = (1 - k) * (1 - k) * 168 + 2 * (1 - k) * k * 234 + k * k * 300;
    const fy = (1 - k) * (1 - k) * 398 + 2 * (1 - k) * k * 434 + k * k * 398;
    let col = flagCols[i];
    if (i === 3) col = v === 0 ? '#ff8fab' : '#ffd166';
    tri(c, fx - 11, fy, fx + 11, fy, fx, fy + 24, col);
  }
  lantern(c, 404, 446, 0.85, '#f2b544');
  line(c, 404, 476, 404, 414, '#4a3325', 5);
  // pier cat; collar bell is difference 7, bell centre (356,462)
  cat(c, 356, 478, 0.95, '#e08a4c', '#f7e3c8', { open: true, stripes: true, collar: '#2a9d8f' });
  if (v === 1) circ(c, 356, 462, 5.5, '#e08a4c'); // paint over the bell

  // sailboat (difference 2: sail emblem) centre (238,492)
  ell(c, 214, 596, 96, 10, 'rgba(255,255,255,0.10)');
  line(c, 214, 402, 214, 568, '#6b4a3a', 6);
  c.beginPath(); // mainsail
  c.moveTo(222, 410); c.quadraticCurveTo(292, 486, 300, 556); c.lineTo(222, 556);
  c.closePath(); c.fillStyle = '#f7efdd'; c.fill();
  c.strokeStyle = 'rgba(120,90,60,0.4)'; c.lineWidth = 2.4; c.stroke();
  if (v === 0) star(c, 246, 492, 21, '#e8a13c');
  else {
    circ(c, 246, 492, 19, '#33477a');
    circ(c, 256, 486, 16, '#f7efdd');
  }
  c.beginPath(); // jib
  c.moveTo(206, 424); c.quadraticCurveTo(150, 492, 128, 556); c.lineTo(206, 556);
  c.closePath(); c.fillStyle = '#f0dfC2'; c.fill(); c.stroke();
  tri(c, 214, 402, 214, 424, 240, 413, '#e4572e');
  c.beginPath(); // hull
  c.moveTo(116, 560); c.lineTo(316, 560); c.quadraticCurveTo(292, 596, 246, 600);
  c.lineTo(168, 600); c.quadraticCurveTo(132, 592, 116, 560); c.closePath();
  c.fillStyle = '#8a4a34'; c.fill();
  c.fillStyle = '#c2545f'; c.fillRect(120, 560, 192, 9);
  lantern(c, 306, 540, 0.6, '#f2b544');
  cat(c, 176, 562, 0.66, '#5b4a68', '#e8dcc8', { open: true });

  // rowboat (difference 6: lantern) lantern centre (588,572)
  ell(c, 528, 648, 88, 9, 'rgba(255,255,255,0.10)');
  c.beginPath();
  c.moveTo(446, 614); c.lineTo(612, 614); c.quadraticCurveTo(592, 646, 540, 650);
  c.lineTo(496, 650); c.quadraticCurveTo(460, 642, 446, 614); c.closePath();
  c.fillStyle = '#2a7f8f'; c.fill();
  c.fillStyle = '#f2b544'; c.fillRect(450, 614, 158, 8);
  line(c, 500, 622, 452, 660, '#a8743c', 6);
  ell(c, 452, 662, 14, 6, '#a8743c');
  rr(c, 516, 592, 40, 24, 4); c.fillStyle = '#a8743c'; c.fill();
  for (const fx of [526, 540, 552]) {
    ell(c, fx, 590, 9, 5, '#b8c9d9');
    tri(c, fx + 8, 590, fx + 15, 585, fx + 15, 595, '#8fa8bc');
    circ(c, fx - 5, 589, 1.6, '#22304a');
  }
  if (v === 0) {
    line(c, 588, 614, 588, 590, '#4a3325', 4.4);
    lantern(c, 588, 578, 0.72, '#f2b544');
  }
  cat(c, 484, 618, 0.7, '#f3e5cf', '#fff8ec', { open: true, bow: '#e4572e' });
}
const HARBOR_DIFFS = [
  { x: 604, y: 332, r: 48, label: 'the lighthouse stripes' },
  { x: 246, y: 492, r: 44, label: 'the sail emblem' },
  { x: 254, y: 313, r: 42, label: 'the dark window' },
  { x: 330, y: 104, r: 42, label: 'the missing gull' },
  { x: 234, y: 424, r: 40, label: 'the bunting flag' },
  { x: 588, y: 580, r: 42, label: 'the rowboat lantern' },
  { x: 356, y: 462, r: 40, label: "the cat's collar bell" },
];

// ---- Level 3: Sakura Garden --------------------------------------------
// Seven differences: pagoda finial, a missing koi, the stone lantern, the
// lotus, the bridge cat's bow, a blossom cluster, the pagoda banner.
function garden(c, v, t) {
  // dawn sky, sun, clouds, misty mountains
  c.fillStyle = grad(c, 0, 0, 0, 480, [[0, '#8e7cc3'], [0.45, '#e8a2b8'], [0.8, '#ffd9a0'], [1, '#ffe9c4']]);
  c.fillRect(0, 0, 720, 480);
  glow(c, 168, 150, 120, 'rgba(255,214,150,0.75)');
  circ(c, 168, 150, 42, '#ffdf9e');
  circ(c, 168, 150, 34, '#ffeec2');
  for (const [cx, cy, s] of [[360, 84, 1], [560, 130, 0.8], [96, 238, 0.7], [660, 56, 0.65]]) {
    ell(c, cx, cy, 62 * s, 16 * s, 'rgba(255,226,232,0.75)');
    ell(c, cx + 36 * s, cy + 8 * s, 44 * s, 13 * s, 'rgba(255,214,226,0.65)');
    ell(c, cx - 40 * s, cy + 9 * s, 40 * s, 12 * s, 'rgba(255,214,226,0.6)');
  }
  const bird = (x, y, s) => {
    c.strokeStyle = 'rgba(70,50,90,0.8)'; c.lineWidth = 2.4; c.lineCap = 'round';
    c.beginPath(); c.arc(x - 8 * s, y, 8 * s, Math.PI * 1.15, Math.PI * 1.95); c.stroke();
    c.beginPath(); c.arc(x + 8 * s, y, 8 * s, Math.PI * 1.05, Math.PI * 1.85); c.stroke();
  };
  bird(300, 150, 1); bird(356, 122, 0.8); bird(452, 168, 0.9);
  c.fillStyle = '#9a8fc0';
  c.beginPath();
  c.moveTo(0, 480); c.lineTo(120, 318); c.lineTo(250, 432); c.lineTo(370, 300);
  c.lineTo(500, 438); c.lineTo(610, 340); c.lineTo(720, 430); c.lineTo(720, 480);
  c.closePath(); c.fill();
  c.fillStyle = 'rgba(255,240,244,0.5)';
  c.beginPath();
  c.moveTo(96, 352); c.lineTo(120, 318); c.lineTo(146, 354); c.lineTo(128, 346);
  c.lineTo(114, 358); c.closePath(); c.fill();
  c.beginPath();
  c.moveTo(344, 336); c.lineTo(370, 300); c.lineTo(398, 338); c.lineTo(380, 330);
  c.lineTo(362, 342); c.closePath(); c.fill();
  c.fillStyle = '#6f9a6a';
  c.beginPath();
  c.moveTo(0, 480); c.quadraticCurveTo(180, 408, 380, 458);
  c.quadraticCurveTo(560, 414, 720, 462); c.lineTo(720, 480); c.closePath(); c.fill();

  // tea house behind the tree
  rr(c, 44, 392, 128, 72, 5); c.fillStyle = '#f3e2c2'; c.fill();
  tri(c, 30, 396, 186, 396, 108, 348, '#5e4a6e');
  tri(c, 44, 396, 172, 396, 108, 360, '#6e5a80');
  rr(c, 62, 412, 34, 34, 4); c.fillStyle = '#ffd98a'; c.fill();
  c.strokeStyle = '#8a5a30'; c.lineWidth = 2.6; c.stroke();
  line(c, 79, 412, 79, 446, '#8a5a30', 2.4);
  rr(c, 118, 410, 30, 54, 8); c.fillStyle = '#7a3049'; c.fill();
  lantern(c, 184, 404, 0.62, '#e4572e');

  // torii gate on its stone path
  c.fillStyle = '#c9b896';
  c.beginPath();
  c.moveTo(318, 680); c.lineTo(338, 470); c.lineTo(378, 470); c.lineTo(404, 680);
  c.closePath(); c.fill();
  for (let i = 0; i < 5; i++) ell(c, 356 + (i % 2) * 12 - 6, 500 + i * 40, 26 - i * 2, 8, '#b3a07e');
  c.fillStyle = '#c63d2e';
  rr(c, 292, 330, 132, 15, 6); c.fill();
  rr(c, 304, 356, 108, 11, 5); c.fill();
  c.fillRect(312, 345, 14, 122); c.fillRect(390, 345, 14, 122);
  c.fillRect(351, 345, 14, 22);
  c.fillStyle = 'rgba(0,0,0,0.16)';
  c.fillRect(320, 345, 6, 122); c.fillRect(398, 345, 6, 122);

  // pagoda on its terrace (finial diff 1 at (604,84), banner diff 7 at (676,252))
  ell(c, 604, 474, 104, 18, '#5d8a58');
  rr(c, 512, 448, 184, 22, 5); c.fillStyle = '#9a958c'; c.fill();
  rr(c, 524, 432, 160, 18, 4); c.fillStyle = '#b0aa9e'; c.fill();
  for (let i = 0; i < 4; i++) {
    rr(c, 584, 470 + i * 2, 40, 5, 2); c.fillStyle = '#8a8578'; c.fill();
  }
  const tiers = [
    { y: 386, w: 132 }, { y: 322, w: 118 }, { y: 262, w: 104 },
    { y: 206, w: 90 }, { y: 154, w: 76 },
  ];
  tiers.forEach((tr, i) => {
    const x = 604 - tr.w / 2;
    rr(c, x + 12, tr.y, tr.w - 24, 48, 3); c.fillStyle = '#f7ead0'; c.fill();
    c.fillStyle = '#c63d2e';
    c.fillRect(x + 12, tr.y, 9, 48); c.fillRect(x + tr.w - 21, tr.y, 9, 48);
    rr(c, 604 - 13, tr.y + 12, 26, 26, 4); c.fillStyle = '#ffd98a'; c.fill();
    c.strokeStyle = '#8a5a30'; c.lineWidth = 2.4; c.stroke();
    line(c, 604, tr.y + 12, 604, tr.y + 38, '#8a5a30', 2.2);
    // curved roof with upturned eaves
    c.fillStyle = '#5e3d5e';
    c.beginPath();
    c.moveTo(x - 14, tr.y + 4);
    c.quadraticCurveTo(x + 6, tr.y - 16, 604, tr.y - 22);
    c.quadraticCurveTo(x + tr.w - 6, tr.y - 16, x + tr.w + 14, tr.y + 4);
    c.quadraticCurveTo(x + tr.w - 4, tr.y - 2, 604, tr.y - 6);
    c.quadraticCurveTo(x + 4, tr.y - 2, x - 14, tr.y + 4);
    c.closePath(); c.fill();
    circ(c, x - 12, tr.y + 8, 4.4, '#f5c86b');
    circ(c, x + tr.w + 12, tr.y + 8, 4.4, '#f5c86b');
  });
  line(c, 604, 132, 604, 96, '#8a5a30', 5);
  circ(c, 604, 84, 12, v === 0 ? '#f5c86b' : '#2a9d8f');
  circ(c, 600, 80, 4, 'rgba(255,255,255,0.75)');
  // banner beside the pagoda
  line(c, 676, 196, 676, 330, '#6b4a3a', 5);
  rr(c, 660, 202, 32, 100, 5);
  c.fillStyle = v === 0 ? '#e4572e' : '#2a7f8f'; c.fill();
  c.strokeStyle = 'rgba(0,0,0,0.25)'; c.lineWidth = 2; c.stroke();
  if (v === 0) { circ(c, 676, 240, 11, '#f5c86b'); circ(c, 676, 240, 6, '#e4572e'); }
  else star(c, 676, 240, 14, '#f5c86b');
  circ(c, 676, 282, 5, 'rgba(255,244,224,0.85)');
  // shrubs at the terrace
  for (const [sx, sy, sr] of [[522, 446, 22], [556, 452, 16], [656, 448, 20], [690, 456, 15]]) {
    circ(c, sx, sy, sr, '#4a7d4e');
    circ(c, sx - sr * 0.4, sy - sr * 0.35, sr * 0.55, '#5d945f');
    circ(c, sx + 4, sy - 6, 3.4, '#ff8fab'); circ(c, sx - 8, sy + 2, 3, '#ffd166');
  }

  // sakura tree (blossom cluster diff 6 at (262,168))
  c.strokeStyle = '#5d4030'; c.lineCap = 'round';
  c.lineWidth = 26;
  c.beginPath(); c.moveTo(118, 486); c.quadraticCurveTo(104, 380, 128, 292); c.stroke();
  c.lineWidth = 15;
  c.beginPath(); c.moveTo(124, 330); c.quadraticCurveTo(76, 268, 44, 210); c.stroke();
  c.beginPath(); c.moveTo(128, 306); c.quadraticCurveTo(196, 252, 252, 196); c.stroke();
  c.lineWidth = 10;
  c.beginPath(); c.moveTo(130, 282); c.quadraticCurveTo(168, 210, 196, 158); c.stroke();
  c.beginPath(); c.moveTo(112, 356); c.quadraticCurveTo(58, 330, 30, 292); c.stroke();
  const cluster = (x, y, r) => {
    circ(c, x, y, r, '#f7a8bc');
    circ(c, x - r * 0.55, y + r * 0.3, r * 0.68, '#fbc2d0');
    circ(c, x + r * 0.55, y + r * 0.28, r * 0.66, '#f28bab');
    circ(c, x - r * 0.2, y - r * 0.45, r * 0.6, '#ffd3de');
    circ(c, x + r * 0.3, y - r * 0.3, r * 0.5, '#fff0f3');
    circ(c, x - r * 0.3, y + r * 0.1, 3.2, '#fff');
    circ(c, x + r * 0.42, y + r * 0.42, 2.8, '#fff');
  };
  cluster(46, 196, 40); cluster(116, 140, 46); cluster(196, 148, 42);
  cluster(88, 252, 38); cluster(168, 224, 44); cluster(238, 244, 34);
  cluster(30, 286, 30); cluster(140, 300, 32);
  if (v === 0) cluster(262, 168, 38);
  else { // bare branch tip with two buds
    c.strokeStyle = '#5d4030'; c.lineWidth = 7;
    c.beginPath(); c.moveTo(252, 196); c.quadraticCurveTo(268, 180, 278, 162); c.stroke();
    circ(c, 272, 172, 6, '#f7a8bc'); circ(c, 262, 184, 5, '#fbc2d0');
  }
  // falling petals
  for (let i = 0; i < 26; i++) {
    const px = (i * 97 + Math.sin(t * 0.9 + i) * 16 + 720) % 720;
    const py = (i * 61 + t * 26) % 560 + 60;
    c.save(); c.translate(px, py); c.rotate(t * 1.4 + i);
    ell(c, 0, 0, 6, 3.6, 'rgba(251,194,208,0.85)');
    c.restore();
  }
  ell(c, 118, 492, 96, 17, '#5d8a58');
  cat(c, 196, 492, 0.82, '#7d7488', '#e8dcc8', { collar: '#2a9d8f' });

  // pond
  c.fillStyle = grad(c, 0, 496, 0, 680, [[0, '#3d9a96'], [0.5, '#2b7f83'], [1, '#1d5f6e']]);
  c.fillRect(0, 496, 720, 184);
  c.fillStyle = '#5d8a58';
  c.beginPath();
  c.moveTo(0, 496); c.quadraticCurveTo(120, 472, 250, 494);
  c.lineTo(250, 510); c.quadraticCurveTo(120, 492, 0, 514); c.closePath(); c.fill();
  c.beginPath();
  c.moveTo(720, 496); c.quadraticCurveTo(600, 470, 480, 494);
  c.lineTo(480, 510); c.quadraticCurveTo(600, 490, 720, 514); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(220,250,246,0.4)'; c.lineWidth = 2.2; c.lineCap = 'round';
  for (let i = 0; i < 34; i++) {
    const wx = (i * 131) % 700 + 10, wy = 522 + (i * 43) % 140;
    c.beginPath(); c.arc(wx, wy, 8 + (i % 4) * 2.6, Math.PI * 1.12, Math.PI * 1.88); c.stroke();
  }
  // lily pads + lotus (difference 4) centre (176,592)
  const pad = (x, y, r) => {
    c.beginPath(); c.moveTo(x, y);
    c.arc(x, y, r, 0.5, Math.PI * 2 - 0.5); c.closePath();
    c.fillStyle = '#3f9455'; c.fill();
    c.strokeStyle = 'rgba(20,60,36,0.4)'; c.lineWidth = 2; c.stroke();
  };
  pad(96, 566, 30); pad(262, 626, 36); pad(430, 580, 28); pad(616, 636, 34); pad(540, 548, 22);
  pad(176, 600, 40);
  if (v === 0) {
    for (const [dx, dy, col] of [[-20, 2, '#f28bab'], [20, 2, '#f28bab'], [-11, -8, '#f7a8bc'], [11, -8, '#f7a8bc'], [0, -14, '#ffd3de']])
      ell(c, 176 + dx, 588 + dy, 12, 17, col);
    circ(c, 176, 588, 7, '#ffd166');
  } else {
    ell(c, 176, 584, 13, 21, '#f28bab');
    ell(c, 168, 590, 9, 15, '#f7a8bc');
    ell(c, 184, 590, 9, 15, '#e87a9c');
    tri(c, 164, 602, 188, 602, 176, 584, '#3f9455');
  }
  // koi (difference 2: the orange koi at (528,616) is missing in B)
  const koi = (x, y, s, col, flip) => {
    c.save(); c.translate(x, y); c.scale(flip ? -s : s, s);
    c.beginPath(); c.ellipse(0, 0, 26, 11, 0.35, 0, Math.PI * 2);
    c.fillStyle = col; c.fill();
    tri(c, 22, -4, 40, -14, 38, 6, col);
    ell(c, -6, -3, 10, 6, 'rgba(255,255,255,0.75)');
    circ(c, -18, -4, 2.6, '#22304a');
    c.restore();
    c.beginPath(); c.ellipse(x, y + 8, 36 * s, 9 * s, 0, 0, Math.PI * 2);
    c.strokeStyle = 'rgba(220,250,246,0.45)'; c.lineWidth = 2; c.stroke();
  };
  koi(120, 644, 1, '#e4572e', false);
  koi(340, 656, 0.9, '#f7ead0', true);
  koi(648, 576, 0.85, '#d90429', true);
  if (v === 0) koi(528, 616, 1.05, '#f28c28', false);
  // stepping stones + reeds
  for (const [sx, sy] of [[286, 566], [336, 590], [392, 566]])
    ell(c, sx, sy, 30, 11, '#9a958c');
  c.strokeStyle = '#3f7d4e'; c.lineWidth = 4; c.lineCap = 'round';
  for (const rx of [24, 40, 688, 704]) for (let i = 0; i < 4; i++) {
    c.beginPath(); c.moveTo(rx + i * 7 - 10, 560);
    c.quadraticCurveTo(rx + i * 7 - 14, 516, rx + i * 7 - 6, 492 + (i % 2) * 14); c.stroke();
  }

  // red arched bridge + cat (bow difference 5, bow centre (366,448))
  c.strokeStyle = 'rgba(198,61,46,0.35)'; c.lineWidth = 13;
  c.beginPath(); c.moveTo(176, 560); c.quadraticCurveTo(366, 492, 556, 560); c.stroke();
  c.fillStyle = '#8a4a34';
  c.fillRect(238, 516, 15, 66); c.fillRect(480, 516, 15, 66);
  c.strokeStyle = '#c63d2e'; c.lineWidth = 17; c.lineCap = 'round';
  c.beginPath(); c.moveTo(168, 540); c.quadraticCurveTo(366, 446, 564, 540); c.stroke();
  c.strokeStyle = '#a83226'; c.lineWidth = 5;
  c.beginPath(); c.moveTo(168, 548); c.quadraticCurveTo(366, 454, 564, 548); c.stroke();
  for (let i = 0; i <= 10; i++) {
    const k = i / 10;
    const bx = (1 - k) * (1 - k) * 168 + 2 * (1 - k) * k * 366 + k * k * 564;
    const by = (1 - k) * (1 - k) * 540 + 2 * (1 - k) * k * 446 + k * k * 540;
    line(c, bx, by - 4, bx, by - 38, '#a83226', 6);
    circ(c, bx, by - 42, 6, '#f5c86b');
  }
  c.strokeStyle = '#c63d2e'; c.lineWidth = 8;
  c.beginPath(); c.moveTo(168, 500); c.quadraticCurveTo(366, 406, 564, 500); c.stroke();
  cat(c, 366, 466, 1.0, '#f3e5cf', '#fff8ec', { open: true, bow: v === 0 ? '#e4572e' : '#b8a2e8' });

  // stone lanterns (difference 3: left lantern lit vs unlit) centre (92,470)
  const stoneLantern = (x, y, lit) => {
    shadow(c, x, y + 42, 34, 8);
    rr(c, x - 24, y + 30, 48, 13, 4); c.fillStyle = '#8a8578'; c.fill();
    c.fillRect(x - 8, y - 2, 16, 34);
    rr(c, x - 20, y - 34, 40, 34, 5); c.fillStyle = '#9a958c'; c.fill();
    if (lit) glow(c, x, y - 17, 44, 'rgba(255,205,110,0.65)');
    rr(c, x - 11, y - 27, 22, 20, 4);
    c.fillStyle = lit ? '#ffd98a' : '#4a4a55'; c.fill();
    tri(c, x - 30, y - 34, x + 30, y - 34, x, y - 58, '#7a7568');
    circ(c, x, y - 62, 6, '#8a8578');
  };
  stoneLantern(92, 470, v === 0);
  stoneLantern(646, 478, true);
  // foreground flowers + grass
  for (let i = 0; i < 22; i++) {
    const fx = (i * 67) % 720, fy = 664 + (i % 3) * 6;
    circ(c, fx, fy, 4.4, ['#ff8fab', '#ffd166', '#fff0f3'][i % 3]);
    circ(c, fx, fy, 1.8, '#e8a13c');
  }
  c.strokeStyle = '#3f7d4e'; c.lineWidth = 3.4;
  for (let i = 0; i < 30; i++) {
    const gx = (i * 53) % 720;
    c.beginPath(); c.moveTo(gx, 680);
    c.quadraticCurveTo(gx - 4, 664, gx - 8, 656 + (i % 4) * 4); c.stroke();
    c.beginPath(); c.moveTo(gx + 6, 680);
    c.quadraticCurveTo(gx + 10, 666, gx + 15, 658 + (i % 3) * 5); c.stroke();
  }
}
const GARDEN_DIFFS = [
  { x: 604, y: 84, r: 40, label: 'the pagoda finial' },
  { x: 528, y: 616, r: 46, label: 'the orange koi' },
  { x: 92, y: 452, r: 44, label: 'the stone lantern' },
  { x: 176, y: 588, r: 44, label: 'the lotus' },
  { x: 366, y: 448, r: 42, label: "the cat's bow" },
  { x: 262, y: 168, r: 48, label: 'the blossom cluster' },
  { x: 676, y: 244, r: 44, label: 'the banner' },
];

// Level table the engine reads: painter, difference list, names, par seconds.
const LEVELS = [
  { name: 'The Cat Cafe at Dusk', sub: 'Level 1 · warm-up', draw: drawCafe, diffs: CAFE_DIFFS, par: 150 },
  { name: 'Starlit Harbor', sub: 'Level 2 · moonrise', draw: drawHarbor, diffs: HARBOR_DIFFS, par: 180 },
  { name: 'Sakura Garden', sub: 'Level 3 · dawn', draw: garden, diffs: GARDEN_DIFFS, par: 210 },
];
