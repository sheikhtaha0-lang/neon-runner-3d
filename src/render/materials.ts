import * as THREE from 'three';

export interface NeonMaterials {
  trackFloor: THREE.MeshStandardMaterial;
  trackRail: THREE.MeshStandardMaterial;
  laneDivider: THREE.MeshBasicMaterial;
  pylon: THREE.MeshStandardMaterial;
  mountain: THREE.MeshStandardMaterial;
  sun: THREE.MeshBasicMaterial;
  runnerBody: THREE.MeshStandardMaterial;
  runnerAccent: THREE.MeshStandardMaterial;
  runnerThruster: THREE.MeshBasicMaterial;
  lowBarrier: THREE.MeshStandardMaterial;
  lowBarrierGlow: THREE.MeshBasicMaterial;
  overheadBeam: THREE.MeshStandardMaterial;
  overheadPost: THREE.MeshStandardMaterial;
  fullBlock: THREE.MeshStandardMaterial;
  fullBlockEdge: THREE.MeshBasicMaterial;
  orbCore: THREE.MeshStandardMaterial;
  orbHalo: THREE.MeshBasicMaterial;
  particleOrb: THREE.MeshBasicMaterial;
  particleCrash: THREE.MeshBasicMaterial;
  dispose(): void;
}

function createNeonGridTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#090418';
    ctx.fillRect(0, 0, size, size);

    ctx.strokeStyle = 'rgba(0, 245, 255, 0.28)';
    ctx.lineWidth = 2;
    const step = 32;
    for (let i = 0; i <= size; i += step) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, size);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(size, i);
      ctx.stroke();
    }

    ctx.strokeStyle = 'rgba(255, 42, 133, 0.35)';
    ctx.lineWidth = 3;
    ctx.strokeRect(1, 1, size - 2, size - 2);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2, 4);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function createNeonMaterials(): NeonMaterials {
  const gridTex = createNeonGridTexture();

  const trackFloor = new THREE.MeshStandardMaterial({
    map: gridTex,
    roughness: 0.75,
    metalness: 0.2,
    emissive: new THREE.Color('#0c0626'),
    emissiveIntensity: 0.5,
  });

  const trackRail = new THREE.MeshStandardMaterial({
    color: '#00f5ff',
    emissive: '#00f5ff',
    emissiveIntensity: 0.85,
    roughness: 0.3,
  });

  const laneDivider = new THREE.MeshBasicMaterial({
    color: '#2a225a',
    transparent: true,
    opacity: 0.85,
  });

  const pylon = new THREE.MeshStandardMaterial({
    color: '#1b0f3a',
    emissive: '#ff2a85',
    emissiveIntensity: 0.55,
    roughness: 0.4,
    flatShading: true,
  });

  const mountain = new THREE.MeshStandardMaterial({
    color: '#110729',
    emissive: '#1e0845',
    emissiveIntensity: 0.45,
    roughness: 0.85,
    flatShading: true,
  });

  const sun = new THREE.MeshBasicMaterial({
    color: '#ff2a85',
    fog: false,
  });

  const runnerBody = new THREE.MeshStandardMaterial({
    color: '#162040',
    emissive: '#004866',
    emissiveIntensity: 0.45,
    metalness: 0.55,
    roughness: 0.25,
    flatShading: true,
  });

  const runnerAccent = new THREE.MeshStandardMaterial({
    color: '#00f5ff',
    emissive: '#00f5ff',
    emissiveIntensity: 1.1,
    roughness: 0.2,
  });

  const runnerThruster = new THREE.MeshBasicMaterial({
    color: '#38f9d7',
  });

  const lowBarrier = new THREE.MeshStandardMaterial({
    color: '#2e1028',
    emissive: '#ff2a85',
    emissiveIntensity: 0.4,
    roughness: 0.4,
    flatShading: true,
  });

  const lowBarrierGlow = new THREE.MeshBasicMaterial({
    color: '#ff2a85',
  });

  const overheadBeam = new THREE.MeshStandardMaterial({
    color: '#ffb800',
    emissive: '#ff9500',
    emissiveIntensity: 0.9,
    roughness: 0.25,
    flatShading: true,
  });

  const overheadPost = new THREE.MeshStandardMaterial({
    color: '#1e1638',
    emissive: '#ffb800',
    emissiveIntensity: 0.25,
    roughness: 0.5,
  });

  const fullBlock = new THREE.MeshStandardMaterial({
    color: '#290814',
    emissive: '#ff2e4c',
    emissiveIntensity: 0.45,
    roughness: 0.35,
    flatShading: true,
  });

  const fullBlockEdge = new THREE.MeshBasicMaterial({
    color: '#ff3358',
  });

  const orbCore = new THREE.MeshStandardMaterial({
    color: '#00f5ff',
    emissive: '#00f5ff',
    emissiveIntensity: 1.2,
    roughness: 0.15,
    flatShading: true,
  });

  const orbHalo = new THREE.MeshBasicMaterial({
    color: '#ff2a85',
    transparent: true,
    opacity: 0.75,
  });

  const particleOrb = new THREE.MeshBasicMaterial({ color: '#00f5ff' });
  const particleCrash = new THREE.MeshBasicMaterial({ color: '#ff3358' });

  return {
    trackFloor,
    trackRail,
    laneDivider,
    pylon,
    mountain,
    sun,
    runnerBody,
    runnerAccent,
    runnerThruster,
    lowBarrier,
    lowBarrierGlow,
    overheadBeam,
    overheadPost,
    fullBlock,
    fullBlockEdge,
    orbCore,
    orbHalo,
    particleOrb,
    particleCrash,
    dispose() {
      gridTex.dispose();
      trackFloor.dispose();
      trackRail.dispose();
      laneDivider.dispose();
      pylon.dispose();
      mountain.dispose();
      sun.dispose();
      runnerBody.dispose();
      runnerAccent.dispose();
      runnerThruster.dispose();
      lowBarrier.dispose();
      lowBarrierGlow.dispose();
      overheadBeam.dispose();
      overheadPost.dispose();
      fullBlock.dispose();
      fullBlockEdge.dispose();
      orbCore.dispose();
      orbHalo.dispose();
      particleOrb.dispose();
      particleCrash.dispose();
    },
  };
}
