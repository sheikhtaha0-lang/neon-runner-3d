import type { GamePhase, InputAction } from '../core/types';

export interface InputHandlers {
  getPhase(): GamePhase;
  onStartOrRestart(): void;
  onAction(action: InputAction): void;
  onTogglePause(): void;
  onToggleMute(): void;
  onAutoPause(): void;
}

export function bindInputControls(
  target: HTMLElement,
  handlers: InputHandlers
): () => void {
  let touchStartX = 0;
  let touchStartY = 0;

  const onKeyDown = (e: KeyboardEvent) => {
    const phase = handlers.getPhase();

    if (e.code === 'KeyM') {
      e.preventDefault();
      handlers.onToggleMute();
      return;
    }

    if (e.code === 'KeyP' || e.code === 'Escape') {
      if (phase === 'playing' || phase === 'paused') {
        e.preventDefault();
        handlers.onTogglePause();
      }
      return;
    }

    if (phase === 'title' || phase === 'gameover') {
      if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        handlers.onStartOrRestart();
      }
      return;
    }

    if (phase !== 'playing') {
      return;
    }

    switch (e.code) {
      case 'ArrowLeft':
      case 'KeyA':
        e.preventDefault();
        handlers.onAction('left');
        break;
      case 'ArrowRight':
      case 'KeyD':
        e.preventDefault();
        handlers.onAction('right');
        break;
      case 'ArrowUp':
      case 'KeyW':
      case 'Space':
        e.preventDefault();
        handlers.onAction('jump');
        break;
      case 'ArrowDown':
      case 'KeyS':
        e.preventDefault();
        handlers.onAction('slide');
        break;
    }
  };

  const onTouchStart = (e: TouchEvent) => {
    if (e.touches.length === 0) return;
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
  };

  const onTouchEnd = (e: TouchEvent) => {
    if (handlers.getPhase() !== 'playing' || e.changedTouches.length === 0) {
      return;
    }
    const dx = e.changedTouches[0].clientX - touchStartX;
    const dy = e.changedTouches[0].clientY - touchStartY;
    const absX = Math.abs(dx);
    const absY = Math.abs(dy);
    const threshold = 28;

    if (Math.max(absX, absY) < threshold) {
      return;
    }
    if (absX > absY) {
      handlers.onAction(dx < 0 ? 'left' : 'right');
    } else {
      handlers.onAction(dy < 0 ? 'jump' : 'slide');
    }
  };

  const onBlur = () => handlers.onAutoPause();
  const onVisibilityChange = () => {
    if (document.hidden) {
      handlers.onAutoPause();
    }
  };

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('blur', onBlur);
  document.addEventListener('visibilitychange', onVisibilityChange);
  target.addEventListener('touchstart', onTouchStart, { passive: true });
  target.addEventListener('touchend', onTouchEnd, { passive: true });

  return () => {
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('blur', onBlur);
    document.removeEventListener('visibilitychange', onVisibilityChange);
    target.removeEventListener('touchstart', onTouchStart);
    target.removeEventListener('touchend', onTouchEnd);
  };
}
