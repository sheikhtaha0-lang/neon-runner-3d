import * as THREE from 'three';
import { BASE_SPEED, MAX_SPEED } from '../core/constants';
import type { GameEvent, GameSnapshot } from '../core/types';
import { createNeonMaterials, type NeonMaterials } from './materials';
import { RenderObjectPool } from './objectPool';
import { RunnerMesh } from './runnerMesh';
import { NeonTrack } from './track';

export class SceneRenderer {
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene: THREE.Scene;
  private readonly camera: THREE.PerspectiveCamera;
  private readonly materials: NeonMaterials;
  private readonly track: NeonTrack;
  private readonly runnerMesh: RunnerMesh;
  private readonly pool: RenderObjectPool;
  private shakeTimer = 0;

  constructor(container: HTMLElement) {
    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#070312');
    this.scene.fog = new THREE.FogExp2('#090418', 0.0115);

    const aspect =
      (container.clientWidth || window.innerWidth) /
      Math.max(1, container.clientHeight || window.innerHeight);
    this.camera = new THREE.PerspectiveCamera(64, aspect, 0.1, 220);
    this.camera.position.set(0, 4.4, 7.6);
    this.camera.lookAt(0, 1.4, -14);

    // Lights
    const hemi = new THREE.HemisphereLight('#7be8ff', '#1a0633', 1.15);
    const dir = new THREE.DirectionalLight('#ffffff', 1.25);
    dir.position.set(6, 14, 10);
    const rim = new THREE.DirectionalLight('#ff2a85', 0.85);
    rim.position.set(-8, 5, -18);
    this.scene.add(hemi, dir, rim);

    this.materials = createNeonMaterials();
    this.track = new NeonTrack(this.materials);
    this.runnerMesh = new RunnerMesh(this.materials);
    this.pool = new RenderObjectPool(this.materials);

    this.scene.add(this.track.group, this.runnerMesh.group, this.pool.group);
  }

  sync(snapshot: GameSnapshot, events: readonly GameEvent[], dt: number): void {
    const isPlaying = snapshot.session.phase === 'playing';
    const isTitle = snapshot.session.phase === 'title';

    for (const ev of events) {
      if (ev === 'orb') {
        this.pool.spawnBurst(snapshot.runner.x, snapshot.runner.y + 1.0, 0, 'orb');
      } else if (ev === 'crash') {
        this.pool.spawnBurst(snapshot.runner.x, snapshot.runner.y + 0.9, 0, 'crash');
        this.shakeTimer = 0.35;
      }
    }

    if (isPlaying || isTitle) {
      this.track.update(snapshot.session.speed, dt, isPlaying);
    }

    this.runnerMesh.sync(snapshot.runner, dt, isPlaying || isTitle);
    this.pool.sync(snapshot.obstacles, snapshot.collectibles, isPlaying ? dt : 0);

    // Smooth camera tracking + speed-reactive FOV
    const speedRatio = THREE.MathUtils.clamp(
      (snapshot.session.speed - BASE_SPEED) / (MAX_SPEED - BASE_SPEED),
      0,
      1
    );
    const targetFov = 63 + speedRatio * 9;
    if (Math.abs(this.camera.fov - targetFov) > 0.05) {
      this.camera.fov = THREE.MathUtils.lerp(this.camera.fov, targetFov, 0.1);
      this.camera.updateProjectionMatrix();
    }

    let shakeX = 0;
    let shakeY = 0;
    if (this.shakeTimer > 0) {
      this.shakeTimer = Math.max(0, this.shakeTimer - dt);
      const amp = (this.shakeTimer / 0.35) * 0.35;
      shakeX = (Math.random() - 0.5) * amp;
      shakeY = (Math.random() - 0.5) * amp;
    }

    const camTargetX = snapshot.runner.x * 0.42;
    this.camera.position.x = THREE.MathUtils.lerp(this.camera.position.x, camTargetX, 0.14) + shakeX;
    this.camera.position.y = 4.4 + shakeY;
    this.camera.lookAt(snapshot.runner.x * 0.25, 1.35, -14);

    this.renderer.render(this.scene, this.camera);
  }

  resize(width: number, height: number): void {
    const w = Math.max(1, width);
    const h = Math.max(1, height);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  dispose(): void {
    this.track.dispose();
    this.runnerMesh.dispose();
    this.pool.dispose();
    this.materials.dispose();
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }
}
