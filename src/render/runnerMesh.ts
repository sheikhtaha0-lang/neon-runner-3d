import * as THREE from 'three';
import type { RunnerState } from '../core/types';
import type { NeonMaterials } from './materials';

export class RunnerMesh {
  readonly group = new THREE.Group();
  private readonly bodyPivot = new THREE.Group();
  private readonly thruster: THREE.Mesh;
  private readonly geometries: THREE.BufferGeometry[] = [];
  private runTime = 0;

  constructor(materials: NeonMaterials) {
    const torsoGeo = new THREE.BoxGeometry(0.74, 0.95, 0.56);
    const headGeo = new THREE.OctahedronGeometry(0.32, 0);
    const visorGeo = new THREE.BoxGeometry(0.46, 0.14, 0.24);
    const wingGeo = new THREE.BoxGeometry(0.22, 0.62, 0.32);
    const thrusterGeo = new THREE.ConeGeometry(0.22, 0.55, 6);

    this.geometries.push(torsoGeo, headGeo, visorGeo, wingGeo, thrusterGeo);

    const torso = new THREE.Mesh(torsoGeo, materials.runnerBody);
    torso.position.y = 0.85;
    this.bodyPivot.add(torso);

    const head = new THREE.Mesh(headGeo, materials.runnerBody);
    head.position.y = 1.56;
    this.bodyPivot.add(head);

    const visor = new THREE.Mesh(visorGeo, materials.runnerAccent);
    visor.position.set(0, 1.56, -0.22);
    this.bodyPivot.add(visor);

    const leftWing = new THREE.Mesh(wingGeo, materials.runnerAccent);
    leftWing.position.set(-0.46, 0.88, 0.08);
    leftWing.rotation.z = 0.22;
    this.bodyPivot.add(leftWing);

    const rightWing = new THREE.Mesh(wingGeo, materials.runnerAccent);
    rightWing.position.set(0.46, 0.88, 0.08);
    rightWing.rotation.z = -0.22;
    this.bodyPivot.add(rightWing);

    this.thruster = new THREE.Mesh(thrusterGeo, materials.runnerThruster);
    this.thruster.rotation.x = Math.PI / 2;
    this.thruster.position.set(0, 0.78, 0.45);
    this.bodyPivot.add(this.thruster);

    this.group.add(this.bodyPivot);
  }

  sync(runner: Readonly<RunnerState>, dt: number, isPlaying: boolean): void {
    if (isPlaying) {
      this.runTime += dt * 14;
    }

    const bob = runner.pose === 'running' && isPlaying ? Math.sin(this.runTime) * 0.07 : 0;
    this.group.position.set(runner.x, runner.y + bob, 0);

    // Smooth lateral banking into lane changes
    const targetX = runner.lane * 3.0;
    const bank = THREE.MathUtils.clamp((runner.x - targetX) * 0.22, -0.38, 0.38);
    this.bodyPivot.rotation.z = THREE.MathUtils.lerp(this.bodyPivot.rotation.z, bank, 0.25);

    if (runner.pose === 'sliding') {
      this.bodyPivot.scale.y = THREE.MathUtils.lerp(this.bodyPivot.scale.y, 0.44, 0.35);
      this.bodyPivot.rotation.x = THREE.MathUtils.lerp(this.bodyPivot.rotation.x, 0.55, 0.35);
    } else if (runner.pose === 'jumping') {
      this.bodyPivot.scale.y = THREE.MathUtils.lerp(this.bodyPivot.scale.y, 1.06, 0.25);
      const pitch = THREE.MathUtils.clamp(-runner.vy * 0.025, -0.35, 0.35);
      this.bodyPivot.rotation.x = THREE.MathUtils.lerp(this.bodyPivot.rotation.x, pitch, 0.25);
    } else {
      this.bodyPivot.scale.y = THREE.MathUtils.lerp(this.bodyPivot.scale.y, 1.0, 0.3);
      this.bodyPivot.rotation.x = THREE.MathUtils.lerp(this.bodyPivot.rotation.x, -0.1, 0.2);
    }

    const pulse = 0.85 + Math.sin(this.runTime * 1.8) * 0.25;
    this.thruster.scale.set(1, pulse, 1);
  }

  dispose(): void {
    for (const g of this.geometries) {
      g.dispose();
    }
  }
}
