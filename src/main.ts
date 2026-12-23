import './style.css';
import { GameEngine } from './core/engine';
import type { GameEvent } from './core/types';
import { SoundEffects } from './io/audio';
import { HudController } from './io/hud';
import { bindInputControls } from './io/input';
import { LocalRecordStorage } from './io/storage';
import { SceneRenderer } from './render/sceneRenderer';

const mount = document.getElementById('canvas-mount');
if (!mount) {
  throw new Error('Missing #canvas-mount element');
}

const storage = new LocalRecordStorage();
const engine = new GameEngine(storage);
const renderer = new SceneRenderer(mount);
const audio = new SoundEffects();
const pendingEvents: GameEvent[] = [];

audio.setMuted(engine.getSnapshot().muted);

const syncUiAndAudio = (events: readonly GameEvent[]) => {
  if (events.length > 0) {
    pendingEvents.push(...events);
    audio.playEvents(events);
  }
  const snapshot = engine.getSnapshot();
  audio.setPlaying(snapshot.session.phase === 'playing');
  hud.sync(snapshot);
};

const unlockAudio = () => {
  audio.unlock();
};

window.addEventListener('pointerdown', unlockAudio, { passive: true });
window.addEventListener('keydown', unlockAudio);
window.addEventListener('touchstart', unlockAudio, { passive: true });

const hud = new HudController({
  onStart: () => {
    audio.unlock();
    syncUiAndAudio(engine.start());
  },
  onRestart: () => {
    audio.unlock();
    syncUiAndAudio(engine.restart());
  },
  onResume: () => {
    audio.unlock();
    syncUiAndAudio(engine.resume());
  },
  onTogglePause: () => syncUiAndAudio(engine.togglePause()),
  onToggleMute: () => {
    const muted = engine.toggleMute();
    audio.setMuted(muted);
    if (!muted) {
      audio.unlock();
      audio.playEvents(['lane']);
    }
    hud.sync(engine.getSnapshot());
  },
});

bindInputControls(mount, {
  getPhase: () => engine.getSnapshot().session.phase,
  onStartOrRestart: () => {
    audio.unlock();
    const phase = engine.getSnapshot().session.phase;
    const events = phase === 'gameover' ? engine.restart() : engine.start();
    syncUiAndAudio(events);
  },
  onAction: (action) => {
    audio.unlock();
    syncUiAndAudio(engine.handleInput(action));
  },
  onTogglePause: () => syncUiAndAudio(engine.togglePause()),
  onToggleMute: () => {
    const muted = engine.toggleMute();
    audio.setMuted(muted);
    if (!muted) {
      audio.unlock();
      audio.playEvents(['lane']);
    }
    hud.sync(engine.getSnapshot());
  },
  onAutoPause: () => syncUiAndAudio(engine.pause()),
});

window.addEventListener('resize', () => {
  renderer.resize(window.innerWidth, window.innerHeight);
});

hud.sync(engine.getSnapshot());

let lastTime = performance.now();
function frame(now: number): void {
  const dt = (now - lastTime) / 1000;
  lastTime = now;

  const stepEvents = engine.step(dt);
  if (stepEvents.length > 0) {
    audio.playEvents(stepEvents);
    pendingEvents.push(...stepEvents);
  }

  const snapshot = engine.getSnapshot();
  audio.setPlaying(snapshot.session.phase === 'playing');
  renderer.sync(snapshot, pendingEvents, Math.min(Math.max(dt, 0), 0.05));
  pendingEvents.length = 0;

  hud.sync(snapshot);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
