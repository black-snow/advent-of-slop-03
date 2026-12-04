import './style.css';
import { Globe } from './globe';
import { unlock } from './audio';

const canvas = document.querySelector<HTMLCanvasElement>('#stage');
if (canvas === null) throw new Error('Missing #stage in index.html');
const shakeBtn = document.querySelector<HTMLButtonElement>('#shake');
const soundBtn = document.querySelector<HTMLButtonElement>('#sound');
if (shakeBtn === null || soundBtn === null) throw new Error('Missing HUD controls in index.html');

let soundOn = true;
const globe = new Globe(canvas, () => soundOn);

function resize(): void {
  globe.resize(window.innerWidth, window.innerHeight, Math.min(2, window.devicePixelRatio || 1));
}
window.addEventListener('resize', resize);
resize();

shakeBtn.addEventListener('click', () => {
  unlock();
  // iOS needs an explicit permission request from a user gesture.
  const dm = DeviceMotionEvent as typeof DeviceMotionEvent & { requestPermission?: () => Promise<string> };
  if (typeof dm.requestPermission === 'function') void dm.requestPermission().catch(() => undefined);
  globe.shake(0.9);
});

soundBtn.addEventListener('click', () => {
  soundOn = !soundOn;
  soundBtn.textContent = soundOn ? '🔊' : '🔇';
  soundBtn.setAttribute('aria-label', soundOn ? 'Mute sound' : 'Unmute sound');
  if (soundOn) unlock();
});

let last = performance.now();
function loop(now: number): void {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  globe.frame(dt);
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);