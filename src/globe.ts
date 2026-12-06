// The snow globe itself: glass dome, wooden base, party lights behind it,
// and all the ways to shake it (pointer drag, button, phone motion).

import { drawCity, drawSky, seedStars, type Geo } from './city';
import { Party } from './particles';
import { playShake } from './audio';

export const STAGE = 1000;

const GEO: Geo = { cx: 500, cy: 452, R: 384, groundY: 758 };

export class Globe {
  energy = 0;
  private ctx: CanvasRenderingContext2D;
  private party: Party;
  private scale = 1;
  private ox = 0;
  private oy = 0;
  private dragging = false;
  private lastX = 0;
  private lastY = 0;
  private time = 0;

  constructor(private canvas: HTMLCanvasElement, private soundOn: () => boolean) {
    const ctx = canvas.getContext('2d');
    if (ctx === null) throw new Error('canvas 2d context unavailable');
    this.ctx = ctx;
    this.party = new Party(GEO);
    seedStars(GEO);
    this.bindPointer();
    this.bindMotion();
  }

  resize(w: number, h: number, dpr: number): void {
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);
    this.scale = Math.min(w, h) / STAGE;
    this.ox = (w - STAGE * this.scale) / 2;
    this.oy = (h - STAGE * this.scale) / 2;
    this.ctx.setTransform(dpr * this.scale, 0, 0, dpr * this.scale, dpr * this.ox, dpr * this.oy);
  }

  toStage(clientX: number, clientY: number): { x: number; y: number } {
    const rect = this.canvas.getBoundingClientRect();
    return { x: (clientX - rect.left - this.ox) / this.scale, y: (clientY - rect.top - this.oy) / this.scale };
  }

  private inGlobe(x: number, y: number): boolean {
    return Math.hypot(x - GEO.cx, y - GEO.cy) < GEO.R;
  }

  shake(strength: number): void {
    this.energy = Math.min(1, this.energy + strength);
    this.party.shake(strength);
    if (this.soundOn()) playShake(strength);
  }

  private bindPointer(): void {
    this.canvas.addEventListener('pointerdown', (e) => {
      const p = this.toStage(e.clientX, e.clientY);
      if (!this.inGlobe(p.x, p.y)) return;
      this.dragging = true;
      this.lastX = p.x;
      this.lastY = p.y;
      this.canvas.classList.add('shaking');
      this.canvas.setPointerCapture(e.pointerId);
    });
    this.canvas.addEventListener('pointermove', (e) => {
      if (!this.dragging) return;
      const p = this.toStage(e.clientX, e.clientY);
      const dx = p.x - this.lastX;
      const dy = p.y - this.lastY;
      this.lastX = p.x;
      this.lastY = p.y;
      const speed = Math.hypot(dx, dy);
      if (speed < 1) return;
      this.party.stir(p.x, p.y, dx, dy);
      if (speed > 8) this.party.shake(Math.min(0.5, speed * 0.006));
      this.energy = Math.min(1, this.energy + speed * 0.004);
      if (speed > 26 && this.soundOn() && Math.random() < 0.12) playShake(0.4);
    });
    const stop = (): void => {
      this.dragging = false;
      this.canvas.classList.remove('shaking');
    };
    this.canvas.addEventListener('pointerup', stop);
    this.canvas.addEventListener('pointercancel', stop);
  }

  private bindMotion(): void {
    let last = 0;
    window.addEventListener('devicemotion', (e) => {
      const a = e.accelerationIncludingGravity;
      if (a === null || a.x === null) return;
      const mag = Math.hypot(a.x ?? 0, a.y ?? 0, a.z ?? 0);
      const now = performance.now();
      if (mag > 22 && now - last > 250) {
        last = now;
        this.shake(Math.min(1, (mag - 18) / 14));
      }
    });
  }

  frame(dt: number): void {
    this.time += dt;
    this.energy = Math.max(0, this.energy - dt * (0.25 + this.energy * 0.35));
    this.party.update(dt, this.energy);
    this.render();
  }

  private render(): void {
    const ctx = this.ctx;
    ctx.save();
    // Page backdrop beyond the stage box.
    ctx.fillStyle = '#0a0a16';
    ctx.fillRect(-this.ox / this.scale, -this.oy / this.scale, STAGE + (2 * this.ox) / this.scale, STAGE + (2 * this.oy) / this.scale);
    this.drawBaseBack();
    this.drawInterior();
    this.drawGlass();
    this.drawBaseFront();
    ctx.restore();
  }

  private drawBackdrop(): void {
    const ctx = this.ctx;
    const g = ctx.createRadialGradient(GEO.cx, GEO.cy, GEO.R * 0.4, GEO.cx, GEO.cy, STAGE * 0.75);
    g.addColorStop(0, '#141028');
    g.addColorStop(1, '#0a0a16');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, STAGE, STAGE);

    const e = this.energy;
    if (e <= 0.02) return;
    // Rotating club beams behind the globe.
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.translate(GEO.cx, GEO.cy);
    const beams = 7;
    for (let i = 0; i < beams; i++) {
      const ang = this.time * (0.5 + e) + (i * Math.PI * 2) / beams;
      const hue = (this.time * 50 + i * 51) % 360;
      ctx.save();
      ctx.rotate(ang);
      const lg = ctx.createLinearGradient(0, 0, STAGE * 0.7, 0);
      lg.addColorStop(0, `hsla(${hue}, 95%, 60%, ${0.36 * e})`);
      lg.addColorStop(1, 'hsla(0, 0%, 0%, 0)');
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(STAGE * 0.75, -STAGE * 0.05);
      ctx.lineTo(STAGE * 0.75, STAGE * 0.05);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    // Glow ring hugging the globe.
    const rg = ctx.createRadialGradient(GEO.cx, GEO.cy, GEO.R * 0.9, GEO.cx, GEO.cy, GEO.R * 1.25);
    rg.addColorStop(0, `hsla(${(this.time * 60) % 360}, 90%, 60%, ${0.12 * e})`);
    rg.addColorStop(1, 'hsla(0, 0%, 0%, 0)');
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, STAGE, STAGE);
    ctx.restore();
  }

  private drawInterior(): void {
    const ctx = this.ctx;
    ctx.save();
    ctx.beginPath();
    ctx.arc(GEO.cx, GEO.cy, GEO.R - 6, 0, Math.PI * 2);
    ctx.clip();
    drawSky(ctx, GEO, this.time, this.energy);
    drawCity(ctx, GEO, this.time, this.energy);
    this.party.draw(ctx, this.time);
    // Inner shading at the bottom of the glass.
    const sg = ctx.createLinearGradient(0, GEO.groundY, 0, GEO.cy + GEO.R);
    sg.addColorStop(0, 'rgba(0,0,0,0)');
    sg.addColorStop(1, 'rgba(0,0,10,0.55)');
    ctx.fillStyle = sg;
    ctx.fillRect(GEO.cx - GEO.R, GEO.groundY, GEO.R * 2, GEO.R);
    ctx.restore();
  }

  private drawGlass(): void {
    const ctx = this.ctx;
    // Rim.
    ctx.lineWidth = 5;
    ctx.strokeStyle = 'rgba(190, 205, 255, 0.35)';
    ctx.beginPath();
    ctx.arc(GEO.cx, GEO.cy, GEO.R - 3, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.beginPath();
    ctx.arc(GEO.cx, GEO.cy, GEO.R - 7, 0, Math.PI * 2);
    ctx.stroke();
    // Highlight: crescent sheen top-left plus a small dot.
    ctx.save();
    ctx.beginPath();
    ctx.arc(GEO.cx, GEO.cy, GEO.R - 8, 0, Math.PI * 2);
    ctx.clip();
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.lineCap = 'round';
    ctx.lineWidth = 16;
    ctx.beginPath();
    ctx.arc(GEO.cx, GEO.cy, GEO.R - 34, Math.PI * 1.05, Math.PI * 1.42);
    ctx.stroke();
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(GEO.cx, GEO.cy, GEO.R - 34, Math.PI * 1.5, Math.PI * 1.6);
    ctx.stroke();
    ctx.restore();
  }

  // Part of the stand behind the glass: rim and inner shadow.
  private drawBaseBack(): void {
    const ctx = this.ctx;
    const topY = GEO.cy + GEO.R - 34;
    // Cup rim, behind the globe.
    ctx.fillStyle = '#8a5533';
    ctx.beginPath();
    ctx.ellipse(GEO.cx, topY + 26, 258, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    // Inner shadow where the glass dips into the cup.
    ctx.fillStyle = '#2a1810';
    ctx.beginPath();
    ctx.ellipse(GEO.cx, topY + 30, 236, 16, 0, 0, Math.PI);
    ctx.fill();
  }

  // Part of the stand in front of the glass: the cup's front wall and body.
  private drawBaseFront(): void {
    const ctx = this.ctx;
    const topY = GEO.cy + GEO.R - 34;
    // Body.
    const wg = ctx.createLinearGradient(0, topY + 26, 0, topY + 150);
    wg.addColorStop(0, '#7a4a2b');
    wg.addColorStop(0.5, '#5d3620');
    wg.addColorStop(1, '#3f2314');
    ctx.fillStyle = wg;
    ctx.beginPath();
    ctx.moveTo(GEO.cx - 250, topY + 26);
    ctx.lineTo(GEO.cx + 250, topY + 26);
    ctx.lineTo(GEO.cx + 300, topY + 150);
    ctx.lineTo(GEO.cx - 300, topY + 150);
    ctx.closePath();
    ctx.fill();
    // Front wall of the cup, covering the globe's bottom.
    ctx.beginPath();
    ctx.moveTo(GEO.cx - 258, topY + 26);
    ctx.ellipse(GEO.cx, topY + 26, 258, 22, 0, Math.PI, 0, true);
    ctx.lineTo(GEO.cx + 250, topY + 26);
    ctx.closePath();
    const fg = ctx.createLinearGradient(0, topY + 4, 0, topY + 48);
    fg.addColorStop(0, '#96603c');
    fg.addColorStop(1, '#5d3620');
    ctx.fillStyle = fg;
    ctx.fill();
    // Rim highlight along the front edge.
    ctx.strokeStyle = 'rgba(255, 214, 160, 0.35)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(GEO.cx, topY + 26, 258, 22, 0, Math.PI * 0.15, Math.PI * 0.85);
    ctx.stroke();
    // Soft shadow under the cup.
    ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
    ctx.beginPath();
    ctx.ellipse(GEO.cx, topY + 40, 244, 14, 0, 0, Math.PI);
    ctx.fill();
    // Plaque.
    ctx.fillStyle = '#c9a24a';
    const pw = 130;
    const ph = 34;
    const px = GEO.cx - pw / 2;
    const py = topY + 74;
    ctx.beginPath();
    ctx.roundRect(px, py, pw, ph, 6);
    ctx.fill();
    ctx.strokeStyle = '#8a6a25';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#3a2a10';
    ctx.font = '700 19px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('BERLIN', GEO.cx, py + ph / 2 + 1);
  }
}