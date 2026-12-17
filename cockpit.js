// Right-hand-drive interior with a cached dashboard and live paint reflections.
var drawCockpit = (() => {
  const pi = Math.PI, TAU = pi * 2;
  const limit = (x, low, high) => Math.max(low, Math.min(high, x));
  let cache;

  function surface(w, h, scale = 1) {
    const d = document.createElement('canvas');
    d.width = Math.ceil(w * scale);
    d.height = Math.ceil(h * scale);
    const c = d.getContext('2d');
    c.scale(scale, scale);
    c.lineCap = c.lineJoin = 'round';
    return c;
  }
  function gradient(c, x1, y1, x2, y2, ...colors) {
    const g = c.createLinearGradient(x1, y1, x2, y2);
    colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v));
    return g;
  }
  function radial(c, x, y, size, ...colors) {
    const g = c.createRadialGradient(x, y, 0, x, y, size);
    colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v));
    return g;
  }
  function paint(c, p, color, stroke, weight = 1) {
    if (typeof p === 'string') p = new Path2D(p);
    if (color) { c.fillStyle = color; c.fill(p); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = weight; c.stroke(p); }
    return p;
  }
  function line(c, x1, y1, x2, y2, color, weight = 1) {
    c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2);
    c.strokeStyle = color; c.lineWidth = weight; c.stroke();
  }
  function circle(c, x, y, r, fill, stroke, width, from = 0, to = TAU) {
    c.beginPath(); c.arc(x, y, r, from, to);
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = width; c.stroke(); }
  }
  function rect(c, x, y, w, h, r, fill, stroke, width) {
    const p = new Path2D();
    r = Math.min(r, w / 2, h / 2);
    p.moveTo(x + r, y); p.arcTo(x + w, y, x + w, y + h, r);
    p.arcTo(x + w, y + h, x, y + h, r); p.arcTo(x, y + h, x, y, r);
    p.arcTo(x, y, x + w, y, r); p.closePath();
    return paint(c, p, fill, stroke, width);
  }
  function label(c, value, x, y, size, color, max = 200, align = 'center', weight = 700) {
    c.font = weight + ' ' + size + 'px Arial, sans-serif';
    c.textBaseline = 'middle'; c.textAlign = align; c.fillStyle = color;
    c.fillText(String(value), x, y, max);
  }
  function steel(c, y, z) {
    return gradient(c, 0, y, 0, z, '#eef0ed', '#adacaa', '#56616e', '#30383e', '#777f84', '#d3d7d6');
  }
  function texture() {
    const c = surface(144, 144);
    const d = c.createImageData(144, 144);
    let seed = 1609;
    for (let i = 0; i < d.data.length; i += 4) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const v = seed & 256 ? 241 : 0;
      d.data[i] = d.data[i + 1] = d.data[i + 2] = v;
      d.data[i + 3] = (seed >> 12) & 13;
    }
    c.putImageData(d, 0, 0);
    return c.canvas;
  }
  function grain(c, src, p) {
    c.fillStyle = c.createPattern(src, 'repeat');
    c.fill(p);
  }
  function vent(c, x, y, width, height) {
    rect(c, x - 2, y - 2, width + 4, height + 4, 7, '#07090c', steel(c, y, y + height), 2);
    c.fillStyle = gradient(c, x, 0, x + width, 0, '#111316','#41464a','#30373d','#171c20');
    for (let yy = y + 2; yy < y + height - 3; yy += 7) {
      c.fillRect(x + 3, yy, width - 6, 3.6);
      line(c, x + 4, yy, x + width - 4, yy, '#83858366');
    }
    rect(c, x + width * .5 - 13, y + height * .43, 26, 6, 2, steel(c, y + height * .43, y + height * .43 + 6));
  }

  function gauge(c, x, rpm, s) {
    const {petrol,accent,jeep,audi,octavia}=s;
    c.save(); c.translate(x, 0);
    const ring = gradient(c, -24, -65, 24, 65, '#3a3f41','#faf6ee','#586060','#d5dbde','#676e6e','#e3e8e8','#464951');
    circle(c,0,0,65,'#0a0b0e','#000',3);
    circle(c,0,0,63,null,ring,3);
    circle(c,0,0,59,radial(c,0,12,70,'#212934','#0b1018','#080b11','#1c222c'),'#49545e',1);
    const start = .745*pi, sweep = 1.51*pi;
    if(s.city){
      c.shadowColor='#169cff';c.shadowBlur=5;
      circle(c,0,0,57,null,'#27baff',2.7,start,start+sweep);
      circle(c,0,0,24,null,'#228bce',1.4);
      c.shadowBlur=0;
    }else if(s.rapid){
      circle(c,0,0,57,null,'#ffc687',1.5,start,start+sweep);
      circle(c,0,0,24,null,'#b18662',.9);
    }else if(octavia){
      circle(c,0,0,57,null,'#246853',2,start,start+sweep);
      circle(c,0,0,24,null,'#82958d',.9);
    }else if(jeep){
      circle(c,0,0,57,null,'#7e1b17',3,start,start+sweep);
      circle(c,0,0,56,null,'#ff7356',1,start,start+sweep);
      circle(c,0,0,24,null,'#45545f',1);
    }
    circle(c,0,0,54,null,'#ffffff35',1,start,start+sweep);
    const high = rpm ? (s.city ? .86 : s.rapid ? .775 : petrol ? .795 : .748) : 1;
    if(rpm&&s.five){
      // A narrow peak-power reference is distinct from the redline band.
      const peak=start+sweep*(s.city?6600:5250)/8000;
      circle(c,0,0,57,null,'#ffffff',4,peak-.016,peak+.016);
    }
    if (rpm) circle(c,0,0,51,null,'#d13829',7,start+high*sweep,start+sweep);
    const steps = rpm ? (petrol ? 40 : 30) : s.speedScale/5;
    const fine = jeep||octavia||s.five;
    if(audi){c.shadowColor='#dcefffad';c.shadowBlur=2.5}
    for (let i=0; i<=steps;i++) {
      const a = start + sweep * i / steps;
      const large = i % (rpm ? 5 : fine ? 4 : 8) === 0;
      const inner = large ? 43 : i % 4 === 0 ? 48 : 50;
      const cs = Math.cos(a), sn = Math.sin(a);
      line(c, inner*cs, inner*sn, 54*cs, 54*sn, audi?'#f9fcff':large?'#f6f8f8':'#bbc2c9', large ? 2.2 : audi?1.18:.84);
      const numbered=large&&(!(octavia||s.five)||rpm||i%8===0||i===steps);
      if (numbered) label(c, rpm ? i / 5 : i*5, 34*cs, 34*sn, rpm ? 12 : fine ? 9 : 10, '#fff', rpm ? 14 : fine ? 15 : 20);
    }
    c.shadowBlur=0;
    label(c, rpm ? '× 1000' : 'km/h', 0, 18, 7.5, '#c1cdda', 32);
    // Under-arc auxiliary boost and temperature scales.
    circle(c,0,0,49,null,'#454b56',4,.307*pi,.693*pi);
    circle(c,0,0,49,null,accent,3,(rpm ? .50 : .39)*pi,.693*pi);
    for(let i=0;i<=8;i++){
      const a = (.307 + .386*i/8)*pi;
      line(c,46*Math.cos(a),46*Math.sin(a),51*Math.cos(a),51*Math.sin(a),'#0a0e14',1.25);
    }
    label(c,rpm?'°C':'BOOST',0,36,7.2,'#cbd1d5');
    c.restore();
  }
  // The Macan has a three-pod cluster. The Cayenne flanks it with two auxiliary dials.
  function porscheDial(c,x,y,r,style,s) {
    c.save();c.translate(x,y); c.scale(r/70,r/70);
    const tach=style==='tach', nav=style==='nav', aux=style==='oil'||style==='boost';
    const silver=tach&&!s.cayenne, ink=silver?'#14191e':'#f6f6f6';
    circle(c,0,0,71,'#050609','#030405',5);
    circle(c,0,0,69,null,gradient(c,-32,-55,53,59,'#30343a','#d2d7d9','#6f767b','#dfe2e5','#202326','#9ea1a4'),3.5);
    circle(c,0,0,65,'#12151a','#30333a',2);
    circle(c,0,0,62,silver
      ?radial(c,5,27,90,'#c4bfb9','#f5f4ee','#e6e3df','#909294')
      :radial(c,4,30,100,'#1b1e23','#14171d','#0b0d10','#242628'),'#111318',1);
    circle(c,0,0,61,null,'#ffffff1a',1,-pi,-.39);
    if(nav){
      circle(c,0,0,52,gradient(c,0,-67,0,67,'#182430','#04090f','#0a0c12'),'#3a4854',.9);
      line(c,-43,-22,43,-22,'#6d7e88');
      line(c,-43,22,43,22,'#6d7e88');

    }else{
      const start=pi*.69, sweep=pi*1.62, max=tach?(s.petrol?8:6):aux?4:7;
      if(tach)circle(c,0,0,55,null,'#d81e1f',9,start+sweep*(s.petrol?.81:.76),start+sweep);
      const dv=aux?4:5;
      for(let j=0;j<=max*dv;j++) {
        const a=start+sweep*j/(max*dv), sn=Math.sin(a),cs=Math.cos(a);
        const major=j%dv===0, n=j/dv;
        const col=tach&&n>=max-1?'#fbfcfd':ink;
        const inner=major?46:54;
        line(c,inner*cs,inner*sn,59*cs,59*sn,col,major?2.5:1.15);
        if(major&&!aux)label(c,tach?n:n*40,36*cs,36*sn,tach?14:11,ink,tach?14:24);
        if(major&&aux)label(c,(style==='oil'?[60,'',100,'',140]:['0','','½','','1'])[n],32*cs,32*sn,14,ink,28);
      }
      if(tach){
        label(c,'1/min × 1000',0,-20,7.4,ink);
        rect(c,-28,16,56,28,4,'#10161a','#83878b',1.2);
        label(c,'km/h',0,51,8.5,ink);
      }else if(aux){
        label(c,style==='oil'?'°C':'BOOST',0,25,14,ink);
      }else{
        label(c,'km/h',0,-19,9,ink);label(c,'TRIP',0,21,8.5,'#bbbfc0');
      }
    }
    c.restore();
  }
  function porscheNeedle(c,x,y,r,t){
    c.save();c.translate(x,y);c.scale(r/70,r/70);
    c.save();c.rotate(pi*(.69+1.62*limit(t,0,1)));
    c.fillStyle='#04050680';c.fillRect(-10,1,68,3.5);
    c.beginPath();c.moveTo(-10,-2.5);c.lineTo(57,-1.3);c.lineTo(57,1);c.lineTo(-10,2.5);c.closePath();
    c.fillStyle='#e72a17';c.fill();
    line(c,0,-1,57,-.7,'#ffb984',1.2); c.restore();
    circle(c,0,0,7.5,'#13171b',steel(c,-7,7),1.5);
    circle(c,0,0,5,'#252a2c');
    c.restore();
  }
  function porscheDials(c,s){
    const {side,small,cayenne}=s;
    if(cayenne){
      porscheDial(c,-163,12,small,'oil',s);porscheDial(c,163,12,small,'boost',s);

    }
    porscheDial(c,-side,2,s.sideR,'speed',s);
    porscheDial(c,side,2,s.sideR,'nav',s);
    porscheDial(c,0,-6,72,'tach',s);
  }
  function porscheLive(c,s,g,speed,gear,rev,ink){
    const {side,sideR}=s;
    if(s.cayenne){
      porscheNeedle(c,-163,12,s.small,.46+.48*(g.motorState?.heat||0));
      porscheNeedle(c,163,12,s.small,limit(g.charge??1,0,1));
    }
    porscheNeedle(c,-side,2,sideR,speed/280);
    porscheNeedle(c,0,-6,72,rev);
    // Draw the readout after the needle in case it traverses the LCD bezel.
    rect(c,-27,12,54,26,3,'#10161a');
    label(c,Math.round(speed),0,25,23,ink,49);
    label(c,((g.dist||0)/1000).toFixed(1),-side,2+sideR*.61,10,ink,sideR*.78);
    const now=new Date();if(typeof replayHour==='function'&&replayHour()!==null)now.setHours(replayHour(),0,0,0);
    const clock=String(now.getHours()).padStart(2,'0')+':'+String(now.getMinutes()).padStart(2,'0');
    label(c,clock,side,2-sideR*.49,sideR*.19,'#ebedef',sideR*.85);
    const gearLetter=g.motorState?.manual?'M':g.boost||prefs.drive===2?'S':'D';
    label(c,g.roam?.reverse?'R':gearLetter+gear,side,2,sideR*.41,ink,sideR);
    label(c,g.boost?'BOOST':['COMFORT','AUTO','SPORT'][prefs.drive],side,2+sideR*.48,sideR*.17,g.boost?ink:'#fbb375',sideR*.92);
  }

  // The small analogue clock and the digital time use the player's device clock.
  function clockFace(c){
    paint(c,'M-77 -8 Q-56 -14 -46 -45 C-31 -90 31 -90 46 -45 Q56 -14 77 -8Z',
      gradient(c,0,-84,0,-8,'#6f7175','#303339','#101316'),'#0b0d11',1.7);
    paint(c,'M-59 -20 C-44 -49 -40 -74 0 -75 C40 -74 44 -49 59 -20',null,'#787a7960',1.4);
    circle(c,0,-43,32,'#07090b',steel(c,-76,-10),3);
    circle(c,0,-43,28,radial(c,0,-37,31,'#252933','#0a0b10'),'#73777c',1.2);
    for(let i=0;i<60;i++){
      const a=i*pi/30, x=Math.sin(a),y=-Math.cos(a),r=i%5===0?20:24;
      line(c,x*r,-43+y*r,x*26,-43+y*26,'#f5f3e9',i%5===0?1.8:.6);
    }
    for(let k=0;k<4;k++)label(c,k===0?'12':k*3,Math.sin(k*pi*.5)*15,-43-Math.cos(k*pi*.5)*15,7.5,'#e7e6e6');
  }
  function clockHands(c,d){
    const min=d.getMinutes(), hour=d.getHours()%12;
    for(const [phase,len,width,color] of [[(hour+min/60)/12,12,2.3,'#fff8ec'],[min/60,20,1.7,'#fff8ec'],[d.getSeconds()/60,24,1.2,'#f24829']]) {
      const x=Math.sin(phase*TAU),y=-Math.cos(phase*TAU);
      line(c,-x*4,-43-y*4,x*len,-43+y*len,color,width);
    }
    circle(c,0,-43,2,'#dad8d5');
  }
  function centreVents(c,s){
    for(const n of [-1,1]){
      c.save();c.scale(n,1);
      paint(c,'M154 -5 Q154 -17 165 -18 L194 -23 Q211 -25 207 -5 L195 114 Q193 129 179 130 L164 127 Q154 125 154 117Z',
        gradient(c,156,0,215,8,'#3a4148','#e2e4e5','#72777b','#0f1116','#d3d8d8'),'#05080a',2.6);
      paint(c,'M160 -5 Q160 -11 166 -12 L193 -17 Q204 -19 201 -6 L190 112 Q190 123 182 123 L167 122 Q160 121 160 116Z','#080b0e','#b8babd',1.2);
      for(let k=0;k<16;k++){
        const y=-4+k*7.8;
        line(c,164,y,196-.09*y,y-3,'#3d444b',3.5);
        line(c,163,y-1.3,196-.09*y,y-4.3,'#8d9498',.9);
      }
      rect(c,166,48,24,9,1.6,steel(c,48,57),'#101215',1.5);
      c.restore();
    }
  }

  function gauges(c, s) {
    const {accent, petrol} = s;
    // Shadow where the lower dashboard wraps around the steering column.
    paint(c,'M-249 60 L249 60 Q213 100 197 510 L-197 510 Q-213 100 -249 60Z',
      radial(c,0,99,261,'#090b0e','#0f1115','#17181b','#4f443d'));
    // Leather-shrouded instrument binnacle.
    const shell = paint(c, 'M-280 79 L-259 -65 Q-252 -102 -192 -113 Q0 -142 192 -113 Q252 -102 259 -65 L280 79 Q0 130 -280 79Z',
      gradient(c,0,-125,0,63,'#636668','#262b2f','#121419','#08090b','#191a1d'), '#525555', 2.2);
    grain(c,s.grain,shell);
    paint(c,'M-250 -50 Q-240 -99 -179 -103 Q0 -125 179 -103 Q240 -99 250 -50',null,'#111416',3);
    c.setLineDash([3,4]);
    paint(c,'M-250 -49 Q-240 -96 -179 -100 Q0 -122 179 -100 Q240 -96 250 -49',null,'#a7a19b88',1);
    c.setLineDash([]);
    paint(c,'M-240 -49 Q-238 -94 -164 -98 L-3 -103 L164 -98 Q235 -97 240 -49 L222 60 Q189 81 137 81 L-137 81 Q-189 81 -221 60Z',
      gradient(c,0,-105,0,91,'#0f1113','#020306','#10151c','#060709'), '#05070b', 5);
    paint(c,'M-227 -24 Q-220 -76 -162 -82 Q0 -95 162 -82 Q220 -76 227 -24',null,'#393d41',3);
    if(s.porsche)porscheDials(c,s);
    else{
    rect(c,-48,-59,96,114,8,'#0b0e13','#333b43',1.6);
    rect(c,-43,-54,86,103,4,gradient(c,0,-54,0,49,'#172435','#0a0e14','#121921'));
    line(c,-39,-27,39,-27,'#59656c',1);
    label(c,s.jeep?(petrol?'km/h  ·  1.4T':'km/h  ·  2.0D'):'km/h',0,23,9,'#bbc6cc',72);
    if(s.five){
      label(c,s.city?'HONDA CITY':'ŠKODA RAPID',0,-73,12,accent,88);
      line(c,-37,-27,37,-27,accent,1.6);
    }else if(s.octavia){
      label(c,'Š K O D A',0,-73,14,'#e5f4eb',73);
      line(c,-37,-27,37,-27,accent,1.4);
    }else if(s.jeep){
      label(c,'Jeep',0,-72,18,'#dce0e2',53,'center',900);
      line(c,-37,-27,37,-27,accent,1.5);
    }
    gauge(c,-109,true,s);
    gauge(c,109,false,s);
    }
    // Steering column, stalks and aluminium paddle switches.
    paint(c,'M-145 148Q-109 54 -58 49L58 49Q109 54 145 148Z',gradient(c,0,50,0,141,'#222326','#0c0d10'));
    for (const side of [-1,1]) {
      c.save(); c.scale(side,1);
      paint(c,'M70 116L264 60Q279 56 284 67L292 82Q295 96 276 101L97 149Z',gradient(c,0,57,0,126,'#434444','#1b1e21','#05070a'),'#07090c',2);
      if(s.jeep||s.five){c.restore();continue}
      paint(c,'M141 140L169 15 Q170 2 180 0 L188 0 Q198 8 197 22L196 134Z',steel(c,-20,75),'#08090a',3);
      paint(c,'M167 92L178 9L189 8L190 104Z',gradient(c,164,16,192,35,'#52555a','#2c3138','#13171b'));
      line(c,178,23,187,23,'#fefefe',1.8);if(side===1)line(c,182.5,18,182.5,28,'#fefefe',1.8);
      c.restore();
    }
  }

  function radioShell(c, s) {
    const w = 286;
    if(s.porsche)clockFace(c);
    rect(c,-163,100,326,184,16,gradient(c,-163,0,163,0,'#1f2124','#0a0d11','#181c20','#0d0e10','#292c30'),steel(c,80,254),3);
    line(c,-140,207,140,207,'#73777b',2);
    for (const x of [-103,103]){
      circle(c,x,247,27,'#131518',steel(c,220,274),4);
      circle(c,x,247,20,'#202427','#04060b',3);
    }
    rect(c,-64,224,128,24,5,'#0b0d11','#484b4d',2);
    label(c,'21°C       AUTO       21°C',0,237,9,'#f6d5c0');
    if (s.modern) {
      rect(c,-w/2-9,-10,w+18,140,9,'#0a0c11',steel(c,-10,135),3);
      rect(c,-w/2-4,-5,w+8,130,7,'#020509','#1e2429',2);
    } else {
      const cover = paint(c,'M-181 167 L-167 18 Q-163 -7 -137 -12 Q-19 -23 133 -14 Q167 -11 176 37 L189 170Z',
        gradient(c,0,-18,0,63,'#5e6162','#23272c','#101316','#090a0c'),'#27292c',3);
      grain(c,s.grain,cover);
      rect(c,-147,-3,294,126,7,'#05070a','#696968',2);
    }
    rect(c,-140,3,280,112,3,gradient(c,0,0,0,110,'#182534','#111b25','#0a111b'));
    c.save();c.beginPath();c.rect(-139,4,104,110);c.clip();
    c.fillStyle='#18262b';c.fillRect(-140,3,105,113);
    // Slightly skewed vector street grid behind the road preview.
    c.translate(-89,50);c.rotate(-.32);
    for(let i=-4;i<=4;i++) {
      const p=22*i;
      line(c,p,-84,p,84,'#29393f',i%3?2:4);line(c,-85,p,85,p,'#364446',i%4?1.25:4);
    }
    paint(c,'M-65 -22L-22 -22L-22 0L-43 21L-66 21Z','#29483e');
    paint(c,'M22 0L64 0L64 44L22 44Z','#223e50');
    c.restore();
    line(c,-35,3,-35,114,'#48515a');
    line(c,-21,76,127,76,'#ffffff30');
    if(s.porsche)centreVents(c,s);
    // Hazard switch and centre air outlets.
    vent(c,-144,140,119,52);vent(c,25,140,119,52);
    rect(c,-18,139,36,53,5,'#0f1216','#55595f',1.5);
    paint(c,'M-10 174L0 155L10 174Z',null,'#d34940',2.8);
    paint(c,'M-5 171L0 162L5 171Z','#a5312f');
  }
  function dashboard(c,s) {
    const {span, cx, scl, cy, nav, grain:texture, modern} = s;
    // Pillars grow out of lower corners, clear of the racing line.
    const pw=Math.min(span*.106,160);
    for(const side of [0,1]) {
      c.save();if(side){c.translate(span,0);c.scale(-1,1)}
      c.scale(pw/160,1);c.translate(0,668);
      paint(c,'M-8 0L156 115L146 161L-8 180Z','#0b0e12');
      paint(c,'M-8 9L139 118L130 144L-8 158Z',
        gradient(c,20,21,0,80,'#d2bea7','#887869','#473f39','#24262a'));
      paint(c,'M-8 17L126 117',null,'#e2d4c277',1.7);
      c.restore();
    }
    c.save();c.scale(span/1600,1);
    // Upper windshield gasket, vents, curved and stitched passenger dashboard.
    const top = paint(c,'M-6 750Q264 731 800 736 Q1336 730 1606 751L1606 1008L-6 1008Z',
      gradient(c,0,737,0,867,'#1b1e23','#535557','#3b3f44','#2b2e32','#151719','#121417'), '#111417',4);
    grain(c,texture,top);
    paint(c,'M-4 751Q271 733 801 738Q1320 734 1601 752',null,'#d5c4aa80',2);
    for(const x of [214,608,1000,1394]){
      for(let i=0;i<4;i++){
        const inset = i * 5;
        line(c,x-149-inset,755+i*3,x+149+inset,755+i*3,'#1c1e21',2.2);
      }
    }
    paint(c,'M0 805Q215 777 603 804Q960 813 1570 795L1600 796',null,'#181a1b',2);
    c.setLineDash([5,4]);
    paint(c,'M0 800Q215 772 603 799Q960 808 1570 790L1600 791',null,'#e6dac798',1.3);
    c.setLineDash([]);
    paint(c,'M-3 867 Q298 853 800 867 Q1212 863 1603 869 L1603 1010 L-3 1010Z',
      gradient(c,0,867,0,1020,...(s.id==='macan'?['#24080b','#992529','#741b20','#350810']:s.jeep?['#55504d','#e1d8cb','#d2c3ae','#8c8173']:modern?['#403932','#b39f84','#7c6b5c','#645240']:['#453e36','#d1b99a','#a18d76','#7c6756'])));
    // Metal edging framing a wood or brushed aluminium inlay.
    const trim = paint(c,'M-7 835 Q254 815 584 837 L950 837 L1607 826 L1607 876 L950 887 L587 890 Q267 866 -7 885Z',
      gradient(c,0,826,0,889,...(s.octavia?['#080b0e','#242b2c','#303739','#101517','#090d0f']:modern?['#1c1f24','#545960','#929497','#53575b','#292e31']:['#150e0e','#442c22','#694533','#35211b','#110e0c'])),
      steel(c,821,887),4);
    c.save();c.clip(trim);
    for(let j=0;j<36;j++){
      c.save();c.translate(0,821+2*j);
      paint(c,modern?'M0 0L1600 -5':'M-12 0 C89 -9 140 -3 250 -10 S435 1 615 6 Q1164 4 1610 -4',null,j%2?'#00000034':'#e3ab7720',.85+Math.sin(j*5)*.48);
      c.restore()
    }
    c.fillStyle=gradient(c,0,0,1600,0,'#0d0e1055','#f6dfb52b','#00000039','#00000055','#b2ac9d32','#00000075');c.fillRect(0,811,1600,98);
    c.restore();
    paint(c,'M0 843Q318 819 612 850L1540 837',null,'#ffffff52',1.4);
    if(s.city){
      c.save();c.shadowColor='#46a0ff';c.shadowBlur=5;
      paint(c,'M0 844Q318 820 612 851L1540 838',null,'#85ccff',1.8);
      c.restore();
    }else if(s.octavia){
      c.save();c.shadowColor='#19fa77';c.shadowBlur=8;
      paint(c,'M0 885Q267 866 587 890L950 887L1600 876',null,'#85faba',2.1);
      c.restore();
    }
    paint(c,'M0 896Q272 865 626 902M232 884L226 1008M347 897L470 905',null,'#22191496',2);
    c.restore();
    // Passenger air vent and side outlet.
    if(span>1420)vent(c,Math.min(105,span*.06),818,127,62);
    if(s.octavia&&span>1650){
      const x=nav.x-283;
      c.save();c.font='italic 600 19px Georgia, serif';
      c.textAlign='center';c.fillStyle='#0b1013';c.fillText('Laurin & Klement',x,865,155);
      c.fillStyle='#f2e6cc';c.fillText('Laurin & Klement',x,863,155);c.restore();
    }
    if(s.five&&span>1640){
      const x=nav.x-266,model=s.city?'C I T Y':'R A P I D';
      label(c,model,x,860,14,'#131924',96);
      label(c,model,x,858,14,'#eef2f1',96);
    }
    if(s.jeep&&span>1640){
      const x=nav.x-254;
      label(c,'C O M P A S S',x,855,14,'#11151a',111);
      label(c,'C O M P A S S',x,853,14,'#e2e3e2',111);
    }
    if(span-cx>405)vent(c,cx+305*scl,814,Math.min(123,span-cx-329*scl),61);
    if(nav) {
      c.save();c.translate(nav.x,nav.y);c.scale(nav.k,nav.k);radioShell(c,s);c.restore();
    }
    c.save();c.translate(cx,cy);c.scale(scl,scl);gauges(c,s);c.restore();
    c.fillStyle=gradient(c,0,725,0,1000,'#05080f00','#070b1008','#04050630');c.fillRect(0,725,span,275);
    c.fillStyle=gradient(c,0,0,span,0,'#00000068','#0000','#0000','#0000','#00000045');c.fillRect(0,743,span,257);
  }

  function porscheHub(c,s){
    const metal=gradient(c,-52,-60,49,59,'#81878c','#dfe2e3','#6f7575','#34383c','#bdbfc2','#56595e');
    const leather=s.cayenne?['#51463d','#262322','#151210']:['#3d4144','#212227','#131519'];
    for(const side of [-1,1]){
      c.save();c.scale(side,1);
      paint(c,'M75 -39 L222 -39 Q228 -39 239 -66 L253 -39 L255 44 Q236 46 229 56 L86 38Z',
        gradient(c,0,-46,0,56,...leather),'#05060a',3);
      paint(c,'M62 -50 Q143 -44 217 -49 L230 -32 Q162 -35 84 -29 L88 25 Q160 30 232 36 L222 55 Q133 44 62 51Z',
        metal,'#151619',1.8);
      paint(c,'M72 -42 Q162 -37 214 -46 M86 35 Q162 38 222 47',null,'#fff5',2);
      paint(c,'M66 -30 L213 -33 L204 27 L83 26Z','#05070a','#131419',3);
      rect(c,106,-28,57,52,5,gradient(c,110,-27,113,29,'#4b5056','#212326','#17191c'),'#0e1011',2);
      rect(c,171,-28,27,37,4,'#14171a','#444851',1.5);
      rect(c,173,-26,23,29,2,steel(c,-27,7),'#111214',1.6);
      for(let j=0;j<8;j++)line(c,175,-24+3.4*j,194,-24+3.4*j,'#16191d',1.3);
      line(c,110,-2,159,-2,'#000',2.1);
      if(side===1){
        paint(c,'M128 -10L135 -18L142 -10M128 7L135 15L142 7',null,'#fff',2.2);
        paint(c,'M179 13L191 13M179 17L191 17M179 21L191 21',null,'#ebebef',1.2);
      }else{
        paint(c,'M127 -15H141M134 -21V-9M127 10H141',null,'#fff',2);
        paint(c,'M176 15L180 15L185 11L185 23L180 19L176 19ZM188 14Q193 17 188 20','#f0f3f7','#f0f3f7',1.5);
      }
      paint(c,'M23 63L88 41L58 244L19 260Z',steel(c,44,244),'#0b0a0a',2.6);
      paint(c,'M11 75L61 83L33 242L9 251Z',gradient(c,12,134,47,150,...leather),'#121418',2);
      c.restore();
    }
    circle(c,0,0,107,'#07080a',metal,4);
    circle(c,0,0,99,radial(c,-20,-61,166,...leather),'#14171b',2.5);
    const center=new Path2D();center.arc(0,0,99,0,TAU);
    grain(c,s.grain,center);
    circle(c,0,0,94,null,'#f8ece445',1.4,-2.96,-1.25);
    circle(c,0,0,90,null,'#0406087e',2);
    c.setLineDash([3,3]);circle(c,0,0,87,null,'#bdb7b274',1.4);c.setLineDash([]);
    // Gold and red enamel crest, drawn in vector paths for low-resolution displays.
    c.save();c.translate(0,-6);
    const gold=gradient(c,-23,-36,21,36,'#deb473','#ffe497','#ad722d','#f6d793','#ba8c39');
    const crest=paint(c,'M-33 -39Q0 -48 33 -39L31 -4Q30 26 0 44Q-30 26 -31 -4Z',gold,'#0b0b08',3.7);
    c.save();c.clip(crest);
    for(const [x,y] of [[0,-25],[-32,3]]){
      for(let j=0;j<4;j++)rect(c,x,y+j*8.2,31,7.9,0,j%2?'#bb1b1b':'#0c0c0b');
    }
    for(const [x,y] of [[-28,-23],[12,5]]){
      for(let j=0;j<3;j++){
        c.save();c.translate(x,y+8*j);
        paint(c,'M0 0 Q8 7 16 0 M3 2 L7 -1 M8 3 L11 -1 M13 2 L16 -2',null,'#18150f',1.55);c.restore();
      }
    }
    paint(c,'M-30 -26L30 -26 M0 -26L0 48 M-32 3L32 3',null,'#ac8039',1);
    paint(c,'M-14 -13Q0 -16 14 -13L13 6Q12 14 0 24Q-12 14 -13 6Z',gold,'#13120f',1.8);
    paint(c,'M-8 -4L-4 -7L0 -6L6 3Q9 -3 11 1L8 7L10 11L5 15L6 10L0 7L-4 14L-4 7L-8 5L-10 0L-4 2L-2 0L-4 -3L-7 -2Z','#171712');
    label(c,'PORSCHE',0,-33,10,'#171710',55);
    c.restore();paint(c,crest,null,gold,2.1);c.restore();
    label(c,'A I R B A G',0,63,7.5,'#ffffff46');
  }
  function marque(c,s){
    if(s.city){
      // Raised chrome Honda H with its tapered outer surround.
      c.save();c.translate(0,-6);
      const chrome=gradient(c,0,-36,0,35,'#ffffff','#a9b5bd','#ffffff','#7e8891','#eef3f5');
      const bezel='M-37 -29 Q0 -34 37 -29 Q43 -27 42 -19 L39 19 Q38 28 29 29 Q0 32 -29 29 Q-38 28 -39 19 L-42 -19 Q-43 -27 -37 -29Z';
      paint(c,bezel,'#080c11','#060809',10);
      paint(c,bezel,null,chrome,5.7);
      paint(c,'M-29 -29 L-18 -30 L-13 -8 Q-12 -5 -8 -5 H8 Q12 -5 13 -8 L18 -30 L29 -29 L24 29 L13 30 L11 12 Q10 7 6 7 H-6 Q-10 7 -11 12 L-13 30 L-24 29Z',chrome,'#fffdfd',1.1);
      c.restore();
    }else if(s.octavia||s.rapid){
      // Polished winged arrow over a deep black enamel centre.
      c.save();c.translate(0,-5);
      const chrome=gradient(c,-13,-33,8,27,'#ffffff','#a3abae','#f9ffff','#adb9bc','#ffffff');
      circle(c,0,0,42,'#05070a','#111417',3);
      circle(c,0,0,38,radial(c,-10,-22,46,'#3b4647','#0e1316','#030509'),steel(c,-40,39),5);
      circle(c,0,0,34,null,'#aebabc',1);
      paint(c,'M-28 -13 Q-23 -23 -13 -27 Q-6 -20 -4 -13 Q-4 -22 -8 -29 Q-1 -32 6 -30 Q12 -22 11 -11 Q15 -20 11 -28 Q20 -25 24 -17 Q24 -6 12 8 L17 8 L17 3 Q25 7 29 13 Q25 19 17 23 L17 18 H-15 L-21 22 L-28 6 H-21 L-15 9 H-6 Q-10 -5 -28 -13 Z',chrome,'#fafcfb',.9);
      circle(c,5,-1,4.4,'#05090a','#6e7978',1.3);
      c.restore();
    }else if(s.jeep){
      // Raised polished lettering over the textured centre pad.
      const chrome=gradient(c,0,-31,0,18,'#d7dbdc','#ffffff','#a8b3b9','#fbffff','#b6bcbf');
      label(c,'Jeep',1,-8,48,'#06090b',110,'center',900);
      label(c,'Jeep',0,-11,48,chrome,110,'center',900);
      for(let i=-3;i<=3;i++)rect(c,i*6-1.8,22,3.6,10,1.8,'#0e1216','#55595b',.8);
      for(const side of [-1,1])circle(c,29*side,26,4.5,'#101316','#5d6161',1);
    } else if(s.id==='merc'){
      circle(c,0,-5,32,'#181b1f',steel(c,-42,28),4);
      c.save();c.translate(0,-5);
      for(let i=0;i<3;i++){
        paint(c,'M0 -32L5 2L0 0Z','#f7f8f7');
        paint(c,'M0 -32L0 0L-5 2Z','#9da6a9');
        c.rotate(TAU/3);
      }
      c.restore();
    } else if(s.id==='bmw'){
      circle(c,0,-5,35,'#14161b',steel(c,-41,31),3.6);
      circle(c,0,-5,23,'#d7d9de',steel(c,-28,16),2.6);
      c.save();c.translate(0,-5);
      for(let i=0;i<2;i++){
        c.beginPath();c.moveTo(0,0);c.arc(0,0,22,pi,pi*1.5);c.closePath();
        c.fillStyle='#2a8add';c.fill();c.rotate(pi);
      }
      for(const [k,t] of [[-1,'B'],[0,'M'],[1,'W']]){
        c.save();c.rotate(.64*k);label(c,t,0,-29,8,'#fcfcfa');c.restore();
      }
      c.restore();
    }
  }

  function makeWheel(s, density) {
    const c=surface(600,600,density);
    c.translate(300,300);
    const light = gradient(c,-260,-260,220,-4,'#a19a90','#d7d8d2','#45474b','#9b958e');
    // Layered circular sections model the curved leather grip and its inner seam.
    circle(c,0,3,264,null,'#00000064',54);
    circle(c,0,0,264,null,'#0a0b0d',47);
    const rim=new Path2D();rim.arc(0,0,286,0,TAU);rim.moveTo(241,0);rim.arc(0,0,241,0,TAU,true);
    const tones=['#090a0b','#282a2d','#393a40','#2b2d32','#202327','#191c20','#121316','#0d0f12','#080a0c','#1c1e23','#0a0b0c'];
    for(let i=0;i<tones.length;i++)circle(c,0,0,284-4.1*i,null,tones[i],5);
    c.save();c.clip(rim);
    c.globalAlpha=.21;
    c.fillStyle=light;c.fillRect(-300,-300,600,600);
    c.globalAlpha=1;
    c.fillStyle=gradient(c,0,-296,0,200,'#00000006','#08090b70','#03050630','#05060a99');
    c.fillRect(-300,-300,600,600);
    for(let side of [-1,1]){
      c.save();c.scale(side,1);
      for(let i=0;i<72;i++){
        let a=-.63+i*.018;
        for(let j=0;j<7;j++){
          const b=a+.009*(j%2),r=248+j*5.4;
          const x=r*Math.cos(b),y=r*Math.sin(b);
          circle(c,x,y+.9,1.24,'#ffffff16');circle(c,x,y,1.18,'#00000090');
        }
      }
      for(const a of [-.69,.715]){
        const x=Math.cos(a),y=Math.sin(a);
        line(c,240*x,240*y,290*x,290*y,'#000000a8',3);
        line(c,240*x+1.8,240*y,290*x+1.8,290*y,'#ffffff32',1.6);
      }
      c.restore();
    }
    grain(c,s.grain,rim);
    c.restore();
    c.setLineDash([3.5,3]);
    circle(c,0,0,246,null,s.id==='macan'?'#ff3544ba':'#c6b6a56b',1.6);
    c.setLineDash([]);
    circle(c,0,0,284,null,'#e7ddd093',1,-pi*.82,-pi*.21);
    circle(c,0,0,242,null,'#c1bdb62d',1.3,-pi*.95,-pi*.05);
    circle(c,0,0,277,null,'#ffffff12',6.5,-pi*.78,-pi*.24);

    if(s.porsche){porscheHub(c,s);return c.canvas}
    // Spokes, polished inserts and multifunction switch blocks.
    for (const side of [-1,1]) {
      c.save();c.scale(side,1);
      paint(c,'M86 -56 L210 -53 Q224 -54 225 -76 Q226 -94 238 -100 L248 -78 Q232 -26 247 34 L225 75 Q219 55 194 48 L90 59Z',
        gradient(c,0,-62,0,58,'#393d42','#191a1f','#17191c','#08090a'),'#090b0d',2.5);
      paint(c,'M96 -49 Q157 -45 209 -49 L195 -39 L171 32 L90 44Z',steel(c,-51,52),'#0a0b0d',1.6);
      paint(c,'M87 -44 L201 -44 L176 32 L89 40Z','#0a0c0e','#515352',1.5);
      rect(c,115,-36,39,55,7,gradient(c,118,-39,124,23,'#4a4d51','#17191b','#373a3d','#131618'),'#000',2);
      rect(c,160,-36,21,29,3,steel(c,-38,-6),'#121317',2);
      for(let y=-32;y<=-10;y+=3)line(c,161,y,180,y,'#202326',1.4);
      line(c,125,-9,146,-9,'#0a0b0d',2);
      paint(c,'M130 -19L135 -25L140 -19M130 4L135 10L140 4',null,'#ddd',1.8);
      if(side===1)paint(c,'M161 4L166 4L170 0L170 11L166 8L161 8ZM174 2Q178 5 174 9','#dbdfdd','#dbdfdd',1.3);
      else paint(c,'M164 1L172 1M164 5L172 5M164 9L172 9',null,'#f2f2ec',1.7);
      paint(c,'M37 59L99 38L63 248L18 265Z',steel(c,46,208),'#0a0b0e',3);
      paint(c,'M23 50L81 62L45 253L16 260Z','#191c20');
      c.restore();
    }
    paint(c,'M-115 -59 Q-104 -89 0 -89 Q104 -89 115 -59 L105 38 Q91 120 0 120 Q-91 120 -105 38Z',
      steel(c,-95,116),'#090a0d',4);
    const hub = paint(c,'M-106 -54 Q-101 -83 0 -83 Q101 -83 106 -54 L97 33 Q89 110 0 110 Q-89 110 -97 33Z',
      radial(c,-19,-70,182,'#43464a','#25272b','#131418','#080a0c'),'#121317',3);
    grain(c,s.grain,hub);
    paint(c,'M-99 -51 Q-92 -76 0 -76 Q92 -76 99 -51',null,'#ffffff2e',1.7);
    paint(c,'M-99 -49 Q-92 -74 0 -74 Q92 -74 99 -49',null,'#000000aa',1.4);
    if(s.audi){
      const chrome=gradient(c,-12,-28,2,13,'#f2f5f5','#858c94','#c9caca','#fcffff','#55585d','#edeeef');
      for(let j=-1.5;j<=1.5;j++)circle(c,27*j,-5,18,null,'#07090b',7);
      for(let j=-1.5;j<=1.5;j++)circle(c,27*j,-6,18,null,chrome,4.1);
      for(let j=-1.5;j<=1.5;j++)circle(c,27*j,-6,18,null,'#fafafa96',1.2,-2.9,-1.2);
    }else marque(c,s);
    label(c,'A I R B A G',0,49,8,'#ffffff34');
    return c.canvas;
  }

  // A narrow strip of paint seen above the curved windscreen seal. At street
  // level the canopy rolls across the clearcoat with distance, stopping in queues.
  const body={a4:'#c6ced1',a6:'#8f1625',q3:'#c68b1d',q5:'#113f97',q7:'#bec8ce',q7old:'#171e33',
    bmw:'#163d94',merc:'#98989a',macan:'#35558a',cayenne:'#7d1722',compass:'#424939',compasspetrol:'#424939',octavia:'#17433A',rapid:'#e1e3de',city:'#941823'};
  function bonnet(c,s,g){
    c.save();c.scale(s.span/1600,1);
    const shade=g.route.urban||g.route.theme==='local';
    const cloud=shade?.5+.3*Math.cos(g.dist*.29)+.2*Math.sin(g.dist*.63):0;
    paint(c,s.hood,body[s.id]||'#59616b');
    c.save();c.clip(s.hood);
    c.fillStyle=gradient(c,0,707,0,739,'#f3ffffc2','#d2eafe4e','#13233577');c.fillRect(0,700,1600,60);
    c.fillStyle='#102d25';c.globalAlpha=.32*cloud;c.fillRect(0,700,1600,60);
    c.globalAlpha=1;
    paint(c,'M248 743L440 709L273 743 M1335 748L1139 712L1376 748','#f4ffff84');
    if(g.night||prefs.rain){c.globalAlpha=g.night?.75:.26;c.fillStyle='#0b1624';c.fillRect(0,700,1600,60)}
    c.restore();
    paint(c,s.seal,'#101822','#3f4b53',2);
    c.restore();
  }
  function build(w,h,id) {
    // Coordinate space uses 1,000 vertical units regardless of device pixel ratio.
    const span=w/h*1000;
    const porsche=id==='macan'||id==='cayenne', cayenne=id==='cayenne';
    const jeep=id==='compass'||id==='compasspetrol';
    const octavia=id==='octavia',rapid=id==='rapid',city=id==='city',five=rapid||city;
    const compact=span<1000, modern=jeep||octavia||city||['q7','q5','a6','bmw','macan'].includes(id);
    const scl = Math.min(1,span/660), cx=span*(compact?.537:.616), cy=compact?810:826;
    const density = limit(h/1000*1.28,.85,1.9);
    const nav=compact?null:porsche?{x:cx-480,y:759,k:.94,porsche}:{x:cx-452,y:modern?755:763,k:1.04};
    const hood=new Path2D('M40 754 Q206 714 465 711 Q710 699 1110 715 Q1378 721 1565 757Z');
    const seal=new Path2D('M0 751 Q460 715 1040 732 Q1384 735 1600 751 L1600 786 H0Z');
    const s = {
      hood,seal,w,h,id,span,scl,cx,cy,nav,compact,modern,
      porsche,cayenne,side:cayenne?106:120,sideR:cayenne?48:58,small:35,
      grain:texture(),jeep,octavia,rapid,city,five,audi:!five&&!octavia&&!jeep&&!porsche&&id!=='bmw'&&id!=='merc',petrol:five||id==='bmw'||id==='macan'||id==='compasspetrol',
      speedScale:octavia?260:city?220:jeep||rapid?240:320,
      accent:city?'#71d9ff':rapid?'#ffc587':octavia?'#79efad':id==='bmw'?'#f78c46':id==='merc'?'#86c6ff':jeep?'#f55141':'#ff1539'
    };
    const dash=surface(span,340,density);dash.translate(0,-660);dashboard(dash,s);
    s.dash=dash.canvas;s.wheel=makeWheel(s,density);
    s.grain=null;
    return s;
  }
  function needle(c,x,t,accent){
    c.save();c.translate(x,0);c.rotate(pi*(.745+1.51*limit(t,0,1)));
    c.fillStyle='#00000088';c.fillRect(-13,-1,68,5);
    if(accent==='#ff1539')line(c,0,0,52,0,'#ff002745',8);
    c.beginPath();c.moveTo(-14,-3);c.lineTo(54,-1);c.lineTo(55,1);c.lineTo(-14,3);c.closePath();
    c.fillStyle=accent;c.fill();
    line(c,2,-.8,53,-.48,'#ffe6ce',.9);
    c.restore();
    circle(c,x,0,7,'#11151c','#b9b9b7',1.5);circle(c,x,0,4,'#383c41');
  }
  function readouts(c,s,g){
    const speed=Math.max(0,g.v || 0), boosting=!!g.boost;
    const ink=boosting?'#70f5ff':s.rapid?'#ffe0b2':s.city?'#d9f9ff':'#edfbff';
    const top=s.five?(g.car.top||g.stats?.top||180)*(boosting||prefs.drive===2?1.065:prefs.drive===0?.87:1):g.stats?.top||240;
    const manual=s.id==='compass';
    const up=s.city?[0,.28,.51,.73,.95,1.17]:s.rapid?[0,.26,.47,.71,.90,1.12]:s.octavia?[0,.19,.36,.55,.745,.935,1.13]:manual?[0,.164,.302,.486,.664,.833,1.08]:s.cayenne?[0,.112,.203,.326,.449,.585,.725,.863,1.08]:[0, .132, .243, .392, .535, .695, .847, 1.08];
    let gear=1;
    while(gear<up.length-1&&speed>up[gear]*top)gear++;
    const low=gear===1?(s.id==='compasspetrol'?.103:.14):.418;
    gear=g.motorState?.gear??gear;
    const rev=g.motorState?.rev??(low+(.763-low)*(speed/top-up[gear-1])/(up[gear]-up[gear-1])+(boosting?.065:0));
    c.save();c.translate(s.cx,s.cy);c.scale(s.scl,s.scl);
    // A stepped shift bar responds to the actual powertrain (CVTs have no
    // shift target). In reverse it becomes a rear parking proximity display.
    const reverse=g.roam?.reverse,motor=g.motorState;
    if(reverse||motor?.change&&!motor.cvt){
      let load=reverse?0:limit((motor.rpm/motor.change-.45)/.55,0,1);
      if(reverse){
        const co=Math.cos(g.roam.a),si=Math.sin(g.roam.a);
        for(const t of g.roam.fleet||[]){
          const dx=t.x-g.roam.x,dz=t.z-g.roam.z,back=co*dz-si*dx;
          if(back>0&&Math.abs(dx*co+dz*si)<2.3)load=Math.max(load,limit((14-back)/10,0,1))
        }
      }
      rect(c,-47,-100,94,10,5,'#0a111a','#536171',1);
      for(let i=0;i<9;i++){
        const lit=load*9>=i+.5;
        rect(c,-43+10*i,-98,6,6,2,lit?(i<5?'#5bffab':i<7?'#ffd05c':'#ff4338'):'#24323b')
      }
    }
    if(s.porsche){porscheLive(c,s,g,speed,gear,rev,ink);c.restore();return}
    if(g.motorState){
      const heat=g.motorState.heat;
      circle(c,-109,0,49,null,'#454b56',4,.307*pi,.693*pi);
      circle(c,-109,0,49,null,heat>.65?'#ff653d':s.accent,3,(.54-.224*heat)*pi,.693*pi);
    }
    if(Number.isFinite(g.charge)){
      const level=limit(g.charge,0,1);
      circle(c,109,0,49,null,'#454b56',4,.307*pi,.693*pi);
      circle(c,109,0,49,null,level<.22?'#ff9737':s.accent,3,(.693-.385*level)*pi,.693*pi);
    }
    const needleColor=s.rapid?'#ff573e':s.city?'#ff7a45':s.octavia?'#f7fcfa':s.accent;
    needle(c,-109,rev,needleColor);
    needle(c,109,speed/s.speedScale,needleColor);
    label(c,g.roam?.reverse?'R':(g.motorState?.manual||s.five?'M':boosting||prefs.drive===2?'S':manual?'M':'D')+(g.motorState?.cvt?'':gear),-24,-40,13,ink);
    label(c,boosting?'BOOST':['COMFORT','AUTO','DYNAMIC'][prefs.drive],18,-39,9,boosting?ink:'#a8c8dc',38);
    label(c,Math.round(speed),0,-5,35,ink,75);
    c.restore();
  }
  function guidance(c,nav,g) {
    // The district path and the race course have different origins. Never
    // display a race checkpoint or a mirrored car from an unrelated street.
    const district=g.roam,points=district?.path;
    const route=g.route, goal=Math.min(route.stops.length-1,(g.checkpoint||0)+1);
    const metres=Math.max(0, Math.round(route.marks[goal]-(g.dist||0)));
    let remaining=0;
    if(points)for(let i=1;i<points.length;i++)
      remaining+=Math.hypot(points[i].x-points[i-1].x,points[i].z-points[i-1].z);
    const display=district?Math.ceil(remaining)+' m':!Number.isFinite(metres)?'Next stop':metres>=1000?(metres/1000).toFixed(1)+' km':metres+' m';
    const accent=g.boost?'#7afaff':'#c1ff29';
    c.save();c.translate(nav.x,nav.y);c.scale(nav.k,nav.k);
    const now=new Date();if(typeof replayHour==='function'&&replayHour()!==null)now.setHours(replayHour(),0,0,0);if(nav.porsche)clockHands(c,now);
    c.save();c.beginPath();c.rect(-139,4,103,110);c.clip();
    c.lineCap=c.lineJoin='round';c.beginPath();c.moveTo(-86,120);
    const p=Math.floor(g.dist||0);
    if(district){
      const co=Math.cos(district.a),si=Math.sin(district.a);
      c.moveTo(-86,75);
      for(const t of points||[]){
        const x=t.x-district.x,z=t.z-district.z;
        c.lineTo(-86+(x*co+z*si)*.53,75+(z*co-x*si)*.53)
      }
    }else for(let i=0;i<=18;i++){
      const z=Math.min(p+i*13,(g.path?.x?.length || Infinity)-1);
      const dx=g.path?.x&&g.path.heading?g.path.x[z]-g.path.x[p]-g.path.heading[p]*(z-p):Math.sin(i*.4)*20;
      c.lineTo(-86+limit(dx*.3,-43,43),83-i*5);
    }
    c.strokeStyle='#040c10';c.lineWidth=9;c.stroke();
    c.strokeStyle=accent;c.lineWidth=5;c.stroke();
    c.translate(-86,75);
    paint(c,'M0 -12L10 9L0 4L-10 9Z','#f3f9fa','#092031',2);c.restore();
    label(c,display,-20,26,17,accent,83,'left');
    const local=String(now.getHours()).padStart(2,'0')+':'+String(now.getMinutes()).padStart(2,'0');
    label(c,local,126,26,14,'#dfe5eb',55,'right');
    label(c,district?.stops?.[district.goal]?.name||route.stops[goal],-20,55,17, '#eff2f8',147,'left');
    label(c,district?.reverse?'REVERSING':route.name,-20,96,12,district?.reverse?'#ffbf75':'#bfccdc',141,'left',500);
    if(g.hazards56&&Math.floor((g.time||0)*2)%2===0)paint(c,'M-10 174L0 155L10 174Z','#ff452c','#ffa14c',2);
    c.restore();
  }

  // A shallow, rear-facing projection. Lane, bend and vehicle coordinates are the
  // same ones used for passing and collisions. Never reveal cars still in front.
  function mirror(c,s,g){
    const k=Math.min(1.16,Math.max(.45,s.span*.00054));
    c.save();
    if(s.standalone){
      c.translate(s.w/2,s.h/2);c.scale(s.w/230,s.h/63)
    }else if(s.compact){
      // Position in the scaled cockpit's 1000-high coordinate frame,
      // even when the backing buffer changes with adaptive resolution.
      const k=limit(s.span/640,.42,.9);
      c.translate(.5*s.span,125);c.scale(k,k)
    }else{
      c.translate(.295*s.span,Math.min(182,Math.max(132,91000/s.h)));c.scale(k,k)
    }
    paint(c,'M-23 -525 L23 -525 L19 -84 L12 -36 L-12 -36 L-19 -84Z',
      gradient(c,-17,0,17,0,'#030405','#191a1f','#101115','#06070a'));
    rect(c,-18,-48,36,14,6,'#181a21','#080c0f',1.5);
    rect(c,-123,-38,246,78,13,'#080a0d','#303643',2.6);
    rect(c,-116,-32,232,65,8,gradient(c,0,-31,0,26,...(g.night?['#0e162b','#263344','#171e29']:['#89a7be','#cdcaba','#5d6568'])),'#0c0f14',3);
    const pane=rect(c,-116,-32,232,65,8);
    c.clip(pane);
    const d=g.dist||0, m=Math.floor(d),heading=g.path?.heading?.[m]||0;
    const road=g.roam?null:g.path?.x, edges=g.route.lanes*1.825+.25;
    c.fillStyle=g.night?'#141c24':'#3b4946';
    for(let i=0;i<23;i++){
      const y=-13-(i*31%11);
      c.fillRect(-118+i*11,y,12,40);
    }
    c.fillStyle=g.night?'#121a21':'#5b5d5c';c.fillRect(-120,-7,240,41);
    function project(z,x){
      const n=Math.max(0,Math.floor(d-z));
      const dx=road&&road[m]!==undefined?road[n]-road[m]+heading*(m-n):0;
      const a=140/(Math.max(z,0)+4);
      return [a*(dx+x-(g.x||0)-.17),a*1.63-8,a];
    }
    function segment(z1,z2,x,col,width){
      const a=project(z1,x),b=project(z2,x);
      line(c,a[0],a[1],b[0],b[1],col,Math.max(.6,width*a[2]));
    }
    for(let i=0;i<10;i++){
      const z=(d%8)+i*8;
      for(let j=1;j<g.route.lanes;j++)segment(z-3,z,3.65*(j-g.route.lanes*.5),'#e1e1e585',.1);
      for(const dir of [-1,1]){
        const col=(Math.floor(d/8)-i)%2?'#f8b22d':'#242930';
        segment(z-8,z,dir*edges,col,.44);
        if(i%3===Math.floor(d/8)%3){
          const [x,y,a]=project(z,dir*edges);
          line(c,x,y,x,y-a*5,'#0c0f16',1);
          circle(c,x,y-a*5,1.3,'#ffe8b3');
        }
      }
    }
    const behind=[];
    let traffic=g.traffic||[];
    if(g.roam){
      const s=g.roam,co=Math.cos(s.a),si=Math.sin(s.a);
      traffic=[];
      for(const t of s.fleet||[]){
        const dx=t.x-s.x,dz=t.z-s.z,back=co*dz-si*dx,x=co*dx+si*dz;
        if(back< -1.2||back>90||Math.abs(x)>Math.min(11,5+back*.48))continue;
        traffic.push({type:t.type,x,z:d-back})
      }
    }
    for(const t of traffic)if(!t.hidden&&!t.ghost&&!t.opposing&&t.z<d-1&&t.z>d-90)behind.push(t);
    for(const peer of [g.rival,...(g.extraRivals||[]),g.police])if(peer&&!peer.hidden&&!peer.finishTime&&peer.z<d-1&&peer.z>d-90)behind.push(peer);
    if(behind.length)behind.sort((a,b)=>a.z-b.z);
    for(const t of behind){
      const [x,y,a]=project(d-t.z,t.x);
      const tall=t.type==='truck'||t.type==='bus'||t.type==='school';
      c.save();c.translate(x,y);c.scale(a,a);
      if(t.type==='bike'||t.type==='swiggy'||t.type==='zomato'||t.type==='zepto'||t.type==='blinkit'){
        const shirt=t.type==='swiggy'?'#ff6909':t.type==='zomato'?'#ed2440':t.type==='zepto'?'#9d42fa':t.type==='blinkit'?'#ffdb21':null;
        rect(c,-.12,-.5,.24,.5,.08,'#151a21');rect(c,-.31,-1.5,.62,1.16,.18,'#233451');
        if(shirt)rect(c,-.31,-1.5,.62,.5,.11,shirt);
        circle(c,0,-1.62,.17,shirt||'#d5fc42');rect(c,-.15,-1.68,.30,.11,.04,'#122334');
        if(t.type==='zepto')line(c,-.29,-1.27,.29,-1.27,'#ff67b9',.12);
        if(t.type==='blinkit')line(c,-.29,-1.27,.29,-1.27,'#167635',.12);
        line(c,-.4,-.98,.4,-.98,'#21242b',.09);circle(c,0,-.89,.15,'#fff6cf');c.restore();continue
      }
      if(t.type==='auto'){
        rect(c,-.61,-1.71,1.22,1.04,.24,'#ffc71a');
        rect(c,-.53,-1.51,1.06,.68,.14,'#122435');
        rect(c,-.64,-.85,1.28,.53,.1,'#00955b');
        rect(c,-.12,-.39,.24,.39,.06,'#11131c');
        for(const side of [-1,1])circle(c,.42*side,-.56,.11,'#fff4c2');
        c.restore();continue
      }
      const col=t.police||t.special==='ambulance'?'#eeeeee':t.rival?(t.colour||'#31849a'):t.type==='thar'?'#ca2f27':t.type==='creta'?'#fdfaf3':t.type==='school'?'#f4c220':t.type==='bus'?'#1464ec':tall?'#435664':'#8c9297';
      rect(c,-.93,tall?-2.7:-1.44,1.86,tall?2.68:1.44,.24,col);
      rect(c,-.78,tall?-2.52:-1.34,1.56,tall?1.45:.52,.1,'#0d1c28');
      if(t.type==='bus')line(c,-.91,-.95,.91,-.95,'#f2f8ff',.09);
      rect(c,-.94,-.62,1.88,.58,.17,'#131e26');
      for(const side of [-1,1])circle(c,.67*side,-.57,.174,'#fff5d4');
      if(t.flashUntil>(g.trafficFlow?.time??g.time))for(const side of [-1,1]){
        line(c,side*.94,-.55,side*1.76,-.58,'#ffeec696',.052);
        circle(c,.67*side,-.57,.25,'#fffef9')
      }
      if(t.police||t.special==='ambulance'){rect(c,-.45,-1.66,.9,.18,.03,Math.floor(g.time*6)%2?'#ff3040':'#288fff')}
      if(t.rival)paint(c,'M-.37 -1.94L.37 -1.94L0 -1.62Z','#57eaff');
      c.restore();
    }
    // Include side-by-side traffic even when the centre mirror can't see it.
    const blocked=[false,false];
    function blindSpot(t){
      if(!t||t.hidden||t.ghost||t.finishTime||t.opposing||t.z<d-7||t.z>d+1.2)return;
      const off=t.x-g.x;if(Math.abs(off)>1.05&&Math.abs(off)<4.85)blocked[+(off>0)]=true
    }
    for(const t of traffic)blindSpot(t);
    blindSpot(g.rival);for(const t of g.extraRivals||[])blindSpot(t);
    for(const i of [0,1]){
      const side=2*i-1,signal=g.indicator===side;
      if(blocked[i]||signal){
        const colour=blocked[i]?'#ffb233':'#a8ff4a';
        rect(c,side*107-4,-10,8,20,3,'#071326c4');
        circle(c,side*107,0,3.6,colour);
        if(signal&&blocked[i])line(c,side*114,-28,side*114,28,colour,4)
      }
    }
    paint(c,'M-67 -33L-12 -33L-50 35L-103 35Z','#ffffff10');
    c.restore();
  }

  function drawCockpit(ctx,w,h,g) {
    if(!w||!h)return;
    const id=g.car.id;
    if(!cache||cache.w!==w||cache.h!==h||cache.id!==id)cache=build(w,h,id);
    const s=cache;
    ctx.save();ctx.scale(h/1000,h/1000);
    bonnet(ctx,s,g);
    mirror(ctx,s,g);
    ctx.drawImage(s.dash,0,660,s.span,340);
    readouts(ctx,s,g);
    const hazards=g.hazards56||g.crashFX?.force>.45&&g.time>=g.crashFX.t&&g.time-g.crashFX.t<2.5;
    if((g.indicator||hazards)&&Math.floor(g.time*2)%2===0){
      ctx.fillStyle='#5dff81';ctx.font='bold 31px Arial';
      if(hazards||g.indicator<0)ctx.fillText('◀',s.cx-110*s.scl,715);
      if(hazards||g.indicator>0)ctx.fillText('▶',s.cx+110*s.scl,715)
    }
    if(s.nav)guidance(ctx,s.nav,g);
    ctx.translate(s.cx,s.cy+(s.porsche?127:111)*s.scl);ctx.scale(s.scl,.84*s.scl);
    ctx.rotate(limit(g.steer||0,-1,1)*.515);
    ctx.drawImage(s.wheel,-300,-300,600,600);
    ctx.restore();
  };
  drawCockpit.rearPane=(ctx,w,h,g)=>mirror(ctx,{standalone:true,compact:true,w,h,span:w},g);
  return drawCockpit;
})();
