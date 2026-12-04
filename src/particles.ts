// The party: confetti, glitter and little party people that fly around the
// globe when you shake it, then settle back onto the Berlin skyline.

import type { Geo } from './city';

type Kind = 'confetti' | 'person' | 'glitter';

interface Particle {
  kind: Kind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  spin: number;
  size: number;
  color: string;
  awake: boolean;
  phase: number;
}

const PALETTE = ['#ff5c8a', '#ffd166', '#06d6a0', '#4cc9f0', '#ef476f', '#9b5de5', '#f15bb5', '#00f5d4', '#fee440', '#ff9f1c'];
const GRAVITY = 520;
const AIR = 0.995;
const rand = (a: number, b: number): number => a + Math.random() * (b - a);

export class Party {
  private parts: Particle[] = [];

  constructor(private geo: Geo) {
    this.spawn();
  }

  private spawn(): void {
    const { cx, cy, R, groundY } = this.geo;
    const hw = Math.sqrt(Math.max(0, R * R - (groundY - cy) * (groundY - cy))) - 34;
    const add = (kind: Kind, size: number): void => {
      this.parts.push({
        kind,
        x: cx + rand(-hw, hw),
        y: groundY - (kind === 'person' ? size * 0.55 : rand(2, 9)),
        vx: 0,
        vy: 0,
        angle: rand(0, Math.PI * 2),
        spin: rand(-3, 3),
        size,
        color: PALETTE[Math.floor(Math.random() * PALETTE.length)] as string,
        awake: false,
        phase: rand(0, Math.PI * 2),
      });
    };
    for (let i = 0; i < 42; i++) add('person', rand(9, 14));
    for (let i = 0; i < 80; i++) add('confetti', rand(4, 7));
    for (let i = 0; i < 55; i++) add('glitter', rand(1.5, 3));
  }

  // Wake everything and throw it upward, scaled by shake strength.
  shake(strength: number): void {
    for (const p of this.parts) {
      p.awake = true;
      p.vx += rand(-1, 1) * 320 * strength;
      p.vy -= rand(0.3, 1) * 520 * strength;
      p.spin = rand(-9, 9);
    }
  }

  // Push particles near a pointer path while dragging.
  stir(x: number, y: number, dx: number, dy: number): void {
    const reach = 140;
    for (const p of this.parts) {
      const ddx = p.x - x;
      const ddy = p.y - y;
      const d2 = ddx * ddx + ddy * ddy;
      if (d2 > reach * reach) continue;
      const fall = 1 - Math.sqrt(d2) / reach;
      p.awake = true;
      p.vx += dx * 9 * fall;
      p.vy += dy * 7 * fall - 160 * fall;
      p.spin += rand(-4, 4) * fall;
    }
  }

  update(dt: number, energy: number): void {
    const { cx, cy, R, groundY } = this.geo;
    const bound = R - 14;
    for (const p of this.parts) {
      if (!p.awake) {
        // Settled: gentle bob for people, slow twinkle for glitter.
        if (p.kind === 'person') p.angle *= 0.9;
        continue;
      }
      p.vy += GRAVITY * dt;
      p.vx *= AIR;
      p.vy *= AIR;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.angle += p.spin * dt;

      // Circular glass wall.
      const dx = p.x - cx;
      const dy = p.y - cy;
      const d = Math.hypot(dx, dy);
      if (d > bound) {
        const nx = dx / d;
        const ny = dy / d;
        p.x = cx + nx * bound;
        p.y = cy + ny * bound;
        const dot = p.vx * nx + p.vy * ny;
        p.vx -= 2 * dot * nx;
        p.vy -= 2 * dot * ny;
        p.vx *= 0.62;
        p.vy *= 0.62;
        p.spin *= 0.8;
      }
      // Ground.
      if (p.y > groundY - p.size * 0.4) {
        p.y = groundY - p.size * 0.4;
        if (Math.abs(p.vy) > 40) {
          p.vy = -p.vy * 0.4;
          p.vx *= 0.85;
        } else {
          p.vy = 0;
          p.vx *= 0.9;
          if (Math.abs(p.vx) < 6 && energy < 0.12) {
            p.awake = false;
            p.vx = 0;
            if (p.kind === 'person') p.angle = 0;
          }
        }
      }
    }
  }

  draw(ctx: CanvasRenderingContext2D, time: number): void {
    for (const p of this.parts) {
      if (p.kind === 'glitter') this.drawGlitter(ctx, p, time);
      else if (p.kind === 'confetti') this.drawConfetti(ctx, p);
      else this.drawPerson(ctx, p, time);
    }
  }

  private drawGlitter(ctx: CanvasRenderingContext2D, p: Particle, time: number): void {
    const tw = p.awake ? 0.9 : 0.35 + 0.3 * Math.sin(time * 2 + p.phase);
    ctx.globalAlpha = tw;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  private drawConfetti(ctx: CanvasRenderingContext2D, p: Particle): void {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.angle);
    ctx.fillStyle = p.color;
    ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.66);
    ctx.restore();
  }

  private drawPerson(ctx: CanvasRenderingContext2D, p: Particle, time: number): void {
    ctx.save();
    ctx.translate(p.x, p.y);
    if (p.awake) ctx.rotate(p.angle);
    const s = p.size;
    ctx.strokeStyle = p.color;
    ctx.fillStyle = p.color;
    ctx.lineWidth = Math.max(1.6, s * 0.16);
    ctx.lineCap = 'round';
    // Head.
    ctx.beginPath();
    ctx.arc(0, -s * 0.62, s * 0.26, 0, Math.PI * 2);
    ctx.fill();
    // Body.
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.36);
    ctx.lineTo(0, s * 0.16);
    ctx.stroke();
    // Arms: up in the air when flying, swaying when settled.
    const swing = p.awake ? -1 : Math.sin(time * 3 + p.phase) * 0.5;
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.22);
    ctx.lineTo(-s * 0.4, -s * 0.22 + swing * s * 0.4);
    ctx.moveTo(0, -s * 0.22);
    ctx.lineTo(s * 0.4, -s * 0.22 + swing * s * 0.4);
    ctx.stroke();
    // Legs.
    ctx.beginPath();
    ctx.moveTo(0, s * 0.16);
    ctx.lineTo(-s * 0.3, s * 0.55);
    ctx.moveTo(0, s * 0.16);
    ctx.lineTo(s * 0.3, s * 0.55);
    ctx.stroke();
    ctx.restore();
  }
}