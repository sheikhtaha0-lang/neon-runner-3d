import type { GameSnapshot } from '../core/types';

export interface HudCallbacks {
  onStart(): void;
  onRestart(): void;
  onResume(): void;
  onTogglePause(): void;
  onToggleMute(): void;
}

function getEl<T extends HTMLElement>(id: string): T {
  const el = document.getElementById(id);
  if (!el) {
    throw new Error(`Missing HUD element #${id}`);
  }
  return el as T;
}

export class HudController {
  private readonly hudEl = getEl<HTMLElement>('hud');
  private readonly scoreEl = getEl<HTMLElement>('hud-score');
  private readonly orbsEl = getEl<HTMLElement>('hud-orbs');
  private readonly distanceEl = getEl<HTMLElement>('hud-distance');
  private readonly speedEl = getEl<HTMLElement>('hud-speed');
  private readonly bestEl = getEl<HTMLElement>('hud-best');
  private readonly muteBtn = getEl<HTMLButtonElement>('btn-mute');
  private readonly pauseBtn = getEl<HTMLButtonElement>('btn-pause');

  private readonly titleOverlay = getEl<HTMLElement>('overlay-title');
  private readonly titleBestEl = getEl<HTMLElement>('title-best');
  private readonly pausedOverlay = getEl<HTMLElement>('overlay-paused');
  private readonly gameoverOverlay = getEl<HTMLElement>('overlay-gameover');
  private readonly newBestBadge = getEl<HTMLElement>('gameover-new-best');
  private readonly finalScoreEl = getEl<HTMLElement>('final-score');
  private readonly finalBestEl = getEl<HTMLElement>('final-best');
  private readonly finalOrbsEl = getEl<HTMLElement>('final-orbs');
  private readonly finalDistanceEl = getEl<HTMLElement>('final-distance');

  constructor(callbacks: HudCallbacks) {
    getEl<HTMLButtonElement>('btn-start').addEventListener('click', callbacks.onStart);
    getEl<HTMLButtonElement>('btn-restart').addEventListener('click', callbacks.onRestart);
    getEl<HTMLButtonElement>('btn-resume').addEventListener('click', callbacks.onResume);
    getEl<HTMLButtonElement>('btn-pause-restart').addEventListener('click', callbacks.onRestart);
    this.pauseBtn.addEventListener('click', callbacks.onTogglePause);
    this.muteBtn.addEventListener('click', callbacks.onToggleMute);
  }

  sync(snapshot: GameSnapshot): void {
    const { session, bestScore, muted } = snapshot;

    this.scoreEl.textContent = String(session.score);
    this.orbsEl.textContent = String(session.orbsCollected);
    this.distanceEl.textContent = `${Math.floor(session.distance)}m`;
    this.speedEl.textContent = String(Math.round(session.speed));
    this.bestEl.textContent = String(bestScore);
    this.titleBestEl.textContent = String(bestScore);

    this.muteBtn.textContent = muted ? '🔇' : '🔊';
    this.muteBtn.classList.toggle('is-muted', muted);
    this.muteBtn.setAttribute('aria-pressed', String(muted));
    this.pauseBtn.textContent = session.phase === 'paused' ? '▶' : '⏸';

    this.hudEl.classList.toggle('hidden', session.phase === 'title');
    this.titleOverlay.classList.toggle('hidden', session.phase !== 'title');
    this.pausedOverlay.classList.toggle('hidden', session.phase !== 'paused');
    this.gameoverOverlay.classList.toggle('hidden', session.phase !== 'gameover');

    if (session.phase === 'gameover') {
      this.finalScoreEl.textContent = String(session.score);
      this.finalBestEl.textContent = String(bestScore);
      this.finalOrbsEl.textContent = String(session.orbsCollected);
      this.finalDistanceEl.textContent = `${Math.floor(session.distance)}m`;
      this.newBestBadge.classList.toggle('hidden', !session.isNewBest);
    }
  }
}
