// The miniature Berlin inside the globe: night sky, distant skyline and the
// landmarks (Funkturm, Brandenburger Tor, Berghain, Fernsehturm).

export interface Geo {
  cx: number;
  cy: number;
  R: number;
  groundY: number;
}

const rand = (a: number, b: number): number => a + Math.random() * (b - a);

interface Star {
  x: number;
  y: number;
  r: number;
  tw: number;
}

let stars: Star[] = [];

export function seedStars(geo: Geo): void {
  stars = [];
  for (let i = 0; i < 90; i++) {
    const a = rand(0, Math.PI * 2);
    const d = Math.sqrt(Math.random()) * (geo.R - 20);
    const x = geo.cx + Math.cos(a) * d;
    const y = geo.cy + Math.sin(a) * d;
    if (y > geo.groundY - 30) continue;
    stars.push({ x, y, r: rand(0.6, 1.8), tw: rand(0, Math.PI * 2) });
  }
}

export function drawSky(ctx: CanvasRenderingContext2D, geo: Geo, time: number, energy: number): void {
  const g = ctx.createRadialGradient(geo.cx, geo.cy - geo.R * 0.4, geo.R * 0.2, geo.cx, geo.cy, geo.R);
  g.addColorStop(0, '#2a2350');
  g.addColorStop(0.6, '#1b1838');
  g.addColorStop(1, '#12102a');
  ctx.fillStyle = g;
  ctx.fillRect(geo.cx - geo.R, geo.cy - geo.R, geo.R * 2, geo.R * 2);

  // Club-light wash inside the dome, driven by shake energy.
  if (energy > 0.02) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 3; i++) {
      const hue = (time * 40 + i * 120) % 360;
      const ox = Math.cos(time * (0.7 + i * 0.3) + i * 2.1) * geo.R * 0.5;
      const oy = Math.sin(time * (0.9 + i * 0.2)) * geo.R * 0.3;
      const rg = ctx.createRadialGradient(geo.cx + ox, geo.cy + oy - 60, 0, geo.cx + ox, geo.cy + oy - 60, geo.R * 0.8);
      rg.addColorStop(0, `hsla(${hue}, 90%, 60%, ${0.16 * energy})`);
      rg.addColorStop(1, 'hsla(0, 0%, 0%, 0)');
      ctx.fillStyle = rg;
      ctx.fillRect(geo.cx - geo.R, geo.cy - geo.R, geo.R * 2, geo.R * 2);
    }
    ctx.restore();
  }

  ctx.save();
  ctx.fillStyle = '#fdf6d8';
  for (const s of stars) {
    ctx.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(time * 1.4 + s.tw));
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function windowGrid(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, cols: number, rows: number, color: string): void {
  ctx.fillStyle = color;
  const gw = w / cols;
  const gh = h / rows;
  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < rows; j++) {
      if ((i * 7 + j * 3) % 5 === 0) continue; // some dark windows
      ctx.fillRect(x + i * gw + gw * 0.25, y + j * gh + gh * 0.25, gw * 0.5, gh * 0.5);
    }
  }
}

function farSkyline(ctx: CanvasRenderingContext2D, geo: Geo): void {
  const base = geo.groundY;
  ctx.fillStyle = '#191634';
  const blocks: Array<[number, number, number]> = [
    [270, 60, 70], [330, 45, 95], [470, 55, 80], [560, 40, 105], [690, 50, 75], [720, 40, 90],
  ];
  for (const [x, w, h] of blocks) {
    ctx.fillRect(x, base - h, w, h);
  }
  ctx.fillStyle = '#221d44';
  const blocks2: Array<[number, number, number]> = [
    [300, 40, 55], [420, 50, 60], [620, 45, 55], [700, 35, 60],
  ];
  for (const [x, w, h] of blocks2) {
    ctx.fillRect(x, base - h, w, h);
  }
}

function funkturn(ctx: CanvasRenderingContext2D, geo: Geo): void {
  // Lattice radio tower: converging legs, rungs, X braces, top mast and bulb.
  const bx = 315;
  const base = geo.groundY;
  const top = base - 205;
  const halfBase = 30;
  const halfTop = 7;
  ctx.strokeStyle = '#3d3866';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(bx - halfBase, base);
  ctx.lineTo(bx - halfTop, top);
  ctx.moveTo(bx + halfBase, base);
  ctx.lineTo(bx + halfTop, top);
  ctx.stroke();

  ctx.lineWidth = 1.5;
  const rungs = 7;
  for (let i = 0; i <= rungs; i++) {
    const t = i / rungs;
    const y = base + (top - base) * t;
    const hw = halfBase + (halfTop - halfBase) * t;
    ctx.beginPath();
    ctx.moveTo(bx - hw, y);
    ctx.lineTo(bx + hw, y);
    ctx.stroke();
    if (i < rungs) {
      const t2 = (i + 1) / rungs;
      const y2 = base + (top - base) * t2;
      const hw2 = halfBase + (halfTop - halfBase) * t2;
      ctx.beginPath();
      ctx.moveTo(bx - hw, y);
      ctx.lineTo(bx + hw2, y2);
      ctx.moveTo(bx + hw, y);
      ctx.lineTo(bx - hw2, y2);
      ctx.stroke();
    }
  }
  // Mast and observation bulb.
  ctx.strokeStyle = '#4a4478';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(bx, top);
  ctx.lineTo(bx, top - 26);
  ctx.stroke();
  ctx.fillStyle = '#5a5490';
  ctx.beginPath();
  ctx.arc(bx, top - 4, 7, 0, Math.PI * 2);
  ctx.fill();
}

function brandenburgGate(ctx: CanvasRenderingContext2D, geo: Geo): void {
  const x = 372;
  const w = 116;
  const base = geo.groundY;
  const h = 92;
  const top = base - h;
  ctx.fillStyle = '#8a815f';
  // Main block.
  ctx.fillRect(x, top + 18, w, h - 18);
  // Columns (5 portals -> 6 column groups). Dark gaps read as passages.
  ctx.fillStyle = '#241f3d';
  const portals = 5;
  const pw = 12;
  const gap = (w - portals * pw) / (portals + 1);
  for (let i = 0; i < portals; i++) {
    const px = x + gap + i * (pw + gap);
    ctx.fillRect(px, base - 46, pw, 46);
  }
  // Entablature and attic.
  ctx.fillStyle = '#9a9068';
  ctx.fillRect(x - 4, top + 10, w + 8, 12);
  ctx.fillRect(x, top, w, 12);
  // Quadriga: small chariot + horses silhouette on top.
  ctx.fillStyle = '#6f684a';
  const qx = x + w / 2;
  ctx.fillRect(qx - 20, top - 6, 40, 6);
  ctx.beginPath();
  ctx.moveTo(qx - 20, top - 6);
  ctx.lineTo(qx - 26, top - 16);
  ctx.lineTo(qx - 18, top - 16);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(qx + 8, top - 14, 4, 8); // Victoria's staff
  ctx.beginPath();
  ctx.arc(qx + 10, top - 16, 2.4, 0, Math.PI * 2);
  ctx.fill();
}

function berghain(ctx: CanvasRenderingContext2D, geo: Geo, time: number, energy: number): void {
  const x = 508;
  const w = 104;
  const base = geo.groundY;
  const h = 58;
  const top = base - h;
  // Bass bounce: a low bob at rest, a real bounce when shaken.
  const bounce = Math.abs(Math.sin(time * (2.4 + energy * 9))) * (1.5 + energy * 5);
  ctx.save();
  ctx.translate(0, -bounce);
  // Dark industrial block (a former power plant).
  ctx.fillStyle = '#17142a';
  ctx.fillRect(x, top, w, h);
  ctx.fillStyle = '#221d3d';
  ctx.fillRect(x, top, w, 6);
  // Chimney.
  ctx.fillStyle = '#17142a';
  ctx.fillRect(x + w - 16, top - 26, 8, 26);
  // Glowing sign, pulses with the beat when shaken.
  const pulse = 0.55 + 0.45 * Math.abs(Math.sin(time * (2 + energy * 10)));
  ctx.save();
  ctx.globalAlpha = 0.5 + 0.5 * pulse;
  ctx.fillStyle = '#ffd166';
  ctx.shadowColor = '#ffd166';
  ctx.shadowBlur = 10 + energy * 14;
  ctx.font = '700 11px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('BERGHAIN', x + w / 2, top + 26);
  ctx.restore();
  ctx.restore();
  // The famous queue: a line of tiny people along the front.
  ctx.fillStyle = '#0d0b1c';
  for (let i = 0; i < 9; i++) {
    const px = x + 6 + i * 6;
    ctx.beginPath();
    ctx.arc(px, base - 3, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(px - 1.4, base - 3, 2.8, 3);
  }
}

// Laser show from Berghain's roof while the globe is shaken; settles when energy fades.
function laserShow(ctx: CanvasRenderingContext2D, geo: Geo, time: number, energy: number): void {
  if (energy < 0.05) return;
  const x = 560;
  const y = geo.groundY - 64;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.lineCap = 'round';
  const beams = 5;
  for (let i = 0; i < beams; i++) {
    const ang = -Math.PI / 2 + Math.sin(time * (1.3 + i * 0.37) + i * 2.1) * (0.55 + energy * 0.5);
    const hue = (time * 70 + i * 72) % 360;
    const len = 260 + energy * 240;
    ctx.strokeStyle = `hsla(${hue}, 95%, 60%, ${0.5 * Math.min(1, energy * 1.6)})`;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    ctx.stroke();
    ctx.strokeStyle = `hsla(${hue}, 95%, 60%, ${0.16 * energy})`;
    ctx.lineWidth = 7;
    ctx.stroke();
  }
  const rg = ctx.createRadialGradient(x, y, 0, x, y, 60);
  rg.addColorStop(0, `hsla(${(time * 90) % 360}, 95%, 65%, ${0.35 * energy})`);
  rg.addColorStop(1, 'hsla(0, 0%, 0%, 0)');
  ctx.fillStyle = rg;
  ctx.fillRect(x - 60, y - 60, 120, 120);
  ctx.restore();
}

function fernsehturm(ctx: CanvasRenderingContext2D, geo: Geo, time: number, energy: number): void {
  const bx = 672;
  const base = geo.groundY;
  const sphereY = base - 250;
  const topAntenna = base - 340;
  // Shaft.
  ctx.strokeStyle = '#565084';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(bx, base);
  ctx.lineTo(bx, sphereY + 24);
  ctx.stroke();
  // Sphere.
  const sg = ctx.createRadialGradient(bx - 8, sphereY - 8, 4, bx, sphereY, 26);
  sg.addColorStop(0, '#8f88c2');
  sg.addColorStop(1, '#4a4478');
  ctx.fillStyle = sg;
  ctx.beginPath();
  ctx.arc(bx, sphereY, 26, 0, Math.PI * 2);
  ctx.fill();
  // Antenna.
  ctx.strokeStyle = '#6a6398';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(bx, sphereY - 24);
  ctx.lineTo(bx, topAntenna);
  ctx.stroke();
  // Aviation light: blinks always, faster when shaken.
  const blink = Math.sin(time * (2.2 + energy * 8)) > 0.2;
  if (blink) {
    ctx.fillStyle = '#ff4d5e';
    ctx.shadowColor = '#ff4d5e';
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.arc(bx, topAntenna, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
  }
}

function genericBuildings(ctx: CanvasRenderingContext2D, geo: Geo): void {
  const base = geo.groundY;
  const spots: Array<[number, number, number, string]> = [
    [268, 34, 66, '#2a2450'],
    [340, 30, 52, '#332b5c'],
    [492, 26, 74, '#2a2450'],
    [618, 30, 60, '#332b5c'],
    [712, 30, 70, '#2a2450'],
  ];
  for (const [x, w, h, c] of spots) {
    ctx.fillStyle = c;
    ctx.fillRect(x, base - h, w, h);
    windowGrid(ctx, x + 3, base - h + 6, w - 6, h - 10, 3, Math.max(2, Math.floor(h / 16)), 'rgba(255, 214, 120, 0.75)');
  }
}

function platform(ctx: CanvasRenderingContext2D, geo: Geo): void {
  const base = geo.groundY;
  const g = ctx.createLinearGradient(0, base, 0, base + 90);
  g.addColorStop(0, '#241f42');
  g.addColorStop(1, '#151129');
  ctx.fillStyle = g;
  ctx.fillRect(geo.cx - geo.R, base, geo.R * 2, 120);
  // Top edge highlight.
  ctx.fillStyle = '#3a3263';
  ctx.fillRect(geo.cx - geo.R, base, geo.R * 2, 3);
}

export function drawCity(ctx: CanvasRenderingContext2D, geo: Geo, time: number, energy: number): void {
  farSkyline(ctx, geo);
  genericBuildings(ctx, geo);
  funkturn(ctx, geo);
  brandenburgGate(ctx, geo);
  berghain(ctx, geo, time, energy);
  fernsehturm(ctx, geo, time, energy);
  laserShow(ctx, geo, time, energy);
  platform(ctx, geo);
}