import * as THREE from 'three';
import { laneToX } from '../core/physics';
import type { Collectible, Obstacle } from '../core/types';
import type { NeonMaterials } from './materials';

interface ParticleSlot {
  mesh: THREE.Mesh;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
}

export class RenderObjectPool {
  readonly group = new THREE.Group();
  private readonly lowPool: THREE.Group[] = [];
  private readonly overheadPool: THREE.Group[] = [];
  private readonly fullPool: THREE.Group[] = [];
  private readonly orbPool: THREE.Group[] = [];
  private readonly particles: ParticleSlot[] = [];
  private readonly geometries: THREE.BufferGeometry[] = [];
  private readonly materials: NeonMaterials;
  private spinAngle = 0;

  constructor(materials: NeonMaterials) {
    this.materials = materials;

    const lowBodyGeo = new THREE.BoxGeometry(2.2, 0.9, 0.65);
    const lowTopGeo = new THREE.BoxGeometry(2.26, 0.18, 0.7);
    const beamBarGeo = new THREE.BoxGeometry(2.4, 0.7, 0.65);
    const beamPostGeo = new THREE.BoxGeometry(0.18, 2.8, 0.32);
    const fullBodyGeo = new THREE.BoxGeometry(2.3, 3.6, 1.35);
    const fullStripGeo = new THREE.BoxGeometry(2.36, 0.14, 1.4);
    const orbCoreGeo = new THREE.OctahedronGeometry(0.34, 0);
    const orbRingGeo = new THREE.TorusGeometry(0.48, 0.045, 6, 16);
    const particleGeo = new THREE.BoxGeometry(0.16, 0.16, 0.16);

    this.geometries.push(
      lowBodyGeo,
      lowTopGeo,
      beamBarGeo,
      beamPostGeo,
      fullBodyGeo,
      fullStripGeo,
      orbCoreGeo,
      orbRingGeo,
      particleGeo
    );

    for (let i = 0; i < 16; i++) {
      const low = new THREE.Group();
      const body = new THREE.Mesh(lowBodyGeo, materials.lowBarrier);
      body.position.y = 0.45;
      const top = new THREE.Mesh(lowTopGeo, materials.lowBarrierGlow);
      top.position.y = 0.98;
      low.add(body, top);
      low.visible = false;
      this.lowPool.push(low);
      this.group.add(low);

      const overhead = new THREE.Group();
      const bar = new THREE.Mesh(beamBarGeo, materials.overheadBeam);
      bar.position.y = 1.9;
      const postL = new THREE.Mesh(beamPostGeo, materials.overheadPost);
      postL.position.set(-1.12, 1.4, 0);
      const postR = new THREE.Mesh(beamPostGeo, materials.overheadPost);
      postR.position.set(1.12, 1.4, 0);
      overhead.add(bar, postL, postR);
      overhead.visible = false;
      this.overheadPool.push(overhead);
      this.group.add(overhead);

      const full = new THREE.Group();
      const monolith = new THREE.Mesh(fullBodyGeo, materials.fullBlock);
      monolith.position.y = 1.8;
      const strip1 = new THREE.Mesh(fullStripGeo, materials.fullBlockEdge);
      strip1.position.y = 1.0;
      const strip2 = new THREE.Mesh(fullStripGeo, materials.fullBlockEdge);
      strip2.position.y = 2.6;
      full.add(monolith, strip1, strip2);
      full.visible = false;
      this.fullPool.push(full);
      this.group.add(full);
    }

    for (let i = 0; i < 36; i++) {
      const orb = new THREE.Group();
      const core = new THREE.Mesh(orbCoreGeo, materials.orbCore);
      const halo = new THREE.Mesh(orbRingGeo, materials.orbHalo);
      orb.add(core, halo);
      orb.visible = false;
      this.orbPool.push(orb);
      this.group.add(orb);
    }

    for (let i = 0; i < 32; i++) {
      const mesh = new THREE.Mesh(particleGeo, materials.particleOrb);
      mesh.visible = false;
      this.group.add(mesh);
      this.particles.push({ mesh, vx: 0, vy: 0, vz: 0, life: 0, maxLife: 0.4 });
    }
  }

  sync(obstacles: readonly Obstacle[], collectibles: readonly Collectible[], dt: number): void {
    this.spinAngle += dt * 3.5;

    let lowIdx = 0;
    let overheadIdx = 0;
    let fullIdx = 0;

    for (const obs of obstacles) {
      if (!obs.active) continue;
      const x = laneToX(obs.lane);
      if (obs.kind === 'low_barrier' && lowIdx < this.lowPool.length) {
        const m = this.lowPool[lowIdx++];
        m.visible = true;
        m.position.set(x, 0, obs.z);
      } else if (obs.kind === 'overhead_beam' && overheadIdx < this.overheadPool.length) {
        const m = this.overheadPool[overheadIdx++];
        m.visible = true;
        m.position.set(x, 0, obs.z);
      } else if (obs.kind === 'full_block' && fullIdx < this.fullPool.length) {
        const m = this.fullPool[fullIdx++];
        m.visible = true;
        m.position.set(x, 0, obs.z);
      }
    }

    for (let i = lowIdx; i < this.lowPool.length; i++) this.lowPool[i].visible = false;
    for (let i = overheadIdx; i < this.overheadPool.length; i++) this.overheadPool[i].visible = false;
    for (let i = fullIdx; i < this.fullPool.length; i++) this.fullPool[i].visible = false;

    let orbIdx = 0;
    for (const orb of collectibles) {
      if (!orb.active || orb.collected || orbIdx >= this.orbPool.length) continue;
      const m = this.orbPool[orbIdx++];
      m.visible = true;
      m.position.set(orb.x, orb.y + Math.sin(this.spinAngle + orb.id) * 0.12, orb.z);
      m.rotation.y = this.spinAngle + orb.id * 0.4;
    }
    for (let i = orbIdx; i < this.orbPool.length; i++) {
      this.orbPool[i].visible = false;
    }

    // Update burst particles
    for (const p of this.particles) {
      if (p.life <= 0) {
        p.mesh.visible = false;
        continue;
      }
      p.life -= dt;
      p.vy -= 18 * dt;
      p.mesh.position.x += p.vx * dt;
      p.mesh.position.y += p.vy * dt;
      p.mesh.position.z += p.vz * dt;
      const scale = Math.max(0.01, p.life / p.maxLife);
      p.mesh.scale.setScalar(scale);
      if (p.life <= 0) {
        p.mesh.visible = false;
      }
    }
  }

  spawnBurst(x: number, y: number, z: number, kind: 'orb' | 'crash'): void {
    const count = kind === 'crash' ? 18 : 8;
    const mat = kind === 'crash' ? this.materials.particleCrash : this.materials.particleOrb;
    let spawned = 0;

    for (const p of this.particles) {
      if (p.life > 0) continue;
      p.mesh.material = mat;
      p.mesh.position.set(x, y, z);
      p.mesh.scale.setScalar(1);
      p.mesh.visible = true;
      const angle = Math.random() * Math.PI * 2;
      const speed = (kind === 'crash' ? 8 : 5) + Math.random() * 5;
      p.vx = Math.cos(angle) * speed;
      p.vy = 3 + Math.random() * 6;
      p.vz = Math.sin(angle) * speed;
      p.maxLife = kind === 'crash' ? 0.55 : 0.35;
      p.life = p.maxLife;
      spawned++;
      if (spawned >= count) break;
    }
  }

  dispose(): void {
    for (const g of this.geometries) {
      g.dispose();
    }
  }
}
