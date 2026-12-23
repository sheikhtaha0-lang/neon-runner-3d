import * as THREE from 'three';
import { LANE_WIDTH } from '../core/constants';
import type { NeonMaterials } from './materials';

const SEGMENT_COUNT = 8;
const SEGMENT_LENGTH = 22;
const TRACK_WIDTH = 10;

export class NeonTrack {
  readonly group = new THREE.Group();
  private readonly segments: THREE.Group[] = [];
  private readonly starfield: THREE.Points;
  private readonly geometries: THREE.BufferGeometry[] = [];
  private readonly starMaterial: THREE.PointsMaterial;

  constructor(materials: NeonMaterials) {
    const floorGeo = new THREE.PlaneGeometry(TRACK_WIDTH, SEGMENT_LENGTH);
    const railGeo = new THREE.BoxGeometry(0.18, 0.25, SEGMENT_LENGTH);
    const dividerGeo = new THREE.PlaneGeometry(0.08, SEGMENT_LENGTH);
    const pylonGeo = new THREE.ConeGeometry(0.45, 3.2, 4);
    const mountainGeo = new THREE.ConeGeometry(6.5, 11, 4);

    this.geometries.push(floorGeo, railGeo, dividerGeo, pylonGeo, mountainGeo);

    for (let i = 0; i < SEGMENT_COUNT; i++) {
      const seg = new THREE.Group();

      const floor = new THREE.Mesh(floorGeo, materials.trackFloor);
      floor.rotation.x = -Math.PI / 2;
      seg.add(floor);

      const leftRail = new THREE.Mesh(railGeo, materials.trackRail);
      leftRail.position.set(-TRACK_WIDTH / 2, 0.12, 0);
      seg.add(leftRail);

      const rightRail = new THREE.Mesh(railGeo, materials.trackRail);
      rightRail.position.set(TRACK_WIDTH / 2, 0.12, 0);
      seg.add(rightRail);

      const divLeft = new THREE.Mesh(dividerGeo, materials.laneDivider);
      divLeft.rotation.x = -Math.PI / 2;
      divLeft.position.set(-LANE_WIDTH / 2, 0.01, 0);
      seg.add(divLeft);

      const divRight = new THREE.Mesh(dividerGeo, materials.laneDivider);
      divRight.rotation.x = -Math.PI / 2;
      divRight.position.set(LANE_WIDTH / 2, 0.01, 0);
      seg.add(divRight);

      const leftPylon = new THREE.Mesh(pylonGeo, materials.pylon);
      leftPylon.position.set(-TRACK_WIDTH / 2 - 1.2, 1.6, 0);
      seg.add(leftPylon);

      const rightPylon = new THREE.Mesh(pylonGeo, materials.pylon);
      rightPylon.position.set(TRACK_WIDTH / 2 + 1.2, 1.6, 0);
      seg.add(rightPylon);

      const leftMountain = new THREE.Mesh(mountainGeo, materials.mountain);
      leftMountain.position.set(-14 - (i % 2) * 3, 5, 0);
      seg.add(leftMountain);

      const rightMountain = new THREE.Mesh(mountainGeo, materials.mountain);
      rightMountain.position.set(14 + ((i + 1) % 2) * 3, 5, 0);
      seg.add(rightMountain);

      seg.position.z = 11 - i * SEGMENT_LENGTH;
      this.segments.push(seg);
      this.group.add(seg);
    }

    // Synthwave horizon sun
    const sunGeo = new THREE.CircleGeometry(24, 32);
    this.geometries.push(sunGeo);
    const sun = new THREE.Mesh(sunGeo, materials.sun);
    sun.position.set(0, 18, -145);
    this.group.add(sun);

    // Lightweight starfield
    const starCount = 240;
    const positions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 180;
      positions[i * 3 + 1] = 8 + Math.random() * 65;
      positions[i * 3 + 2] = -30 - Math.random() * 140;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    this.geometries.push(starGeo);

    this.starMaterial = new THREE.PointsMaterial({
      color: '#a8f9ff',
      size: 0.45,
      fog: false,
    });
    this.starfield = new THREE.Points(starGeo, this.starMaterial);
    this.group.add(this.starfield);
  }

  update(speed: number, dt: number, active: boolean): void {
    const moveZ = (active ? speed : 6) * dt;
    const totalLength = SEGMENT_COUNT * SEGMENT_LENGTH;
    const wrapThreshold = SEGMENT_LENGTH * 1.25;

    for (const seg of this.segments) {
      seg.position.z += moveZ;
      if (seg.position.z > wrapThreshold) {
        seg.position.z -= totalLength;
      }
    }
  }

  dispose(): void {
    for (const g of this.geometries) {
      g.dispose();
    }
    this.starMaterial.dispose();
  }
}
