import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import {
  createKeyboardTexture,
  createScreenTexture,
  createTrackpadTexture,
} from './laptopTextures.js';

/**
 * Initializes the Hero 3D scene:
 * - Floating beveled 3D laptop that smoothly follows the mouse
 * - Tilted glowing orbital rings with real-time 3D->2D projected skill pills
 * - Subtle ambient particle dust field
 */
export function initHeroScene({ stageEl, canvasEl, skillsLayerEl, skills, reducedMotion }) {
  if (!stageEl || !canvasEl || !skillsLayerEl) {
    return { updateScroll: () => {}, dispose: () => {} };
  }

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas: canvasEl,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    });
  } catch {
    return { updateScroll: () => {}, dispose: () => {} };
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 80);
  camera.position.set(0, 1.35, 9.2);

  // Lighting rig
  const ambientLight = new THREE.AmbientLight(0x8aa0d8, 0.72);
  scene.add(ambientLight);

  const hemiLight = new THREE.HemisphereLight(0xaad8ff, 0x0d1226, 0.85);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xeef5ff, 1.65);
  keyLight.position.set(4.5, 6.2, 6.5);
  scene.add(keyLight);

  const rimCyan = new THREE.DirectionalLight(0x38bdf8, 1.5);
  rimCyan.position.set(-5.5, 2.8, -3.8);
  scene.add(rimCyan);

  const rimIndigo = new THREE.DirectionalLight(0x818cf8, 1.25);
  rimIndigo.position.set(5.2, -1.2, -4.2);
  scene.add(rimIndigo);

  // Master container (positioned right on desktop, centered on mobile)
  const heroRig = new THREE.Group();
  scene.add(heroRig);

  // Floating laptop assembly
  const laptop = new THREE.Group();
  heroRig.add(laptop);

  const aluminumMat = new THREE.MeshStandardMaterial({
    color: 0x1c2335,
    metalness: 0.82,
    roughness: 0.28,
  });

  const aluminumDarkMat = new THREE.MeshStandardMaterial({
    color: 0x101522,
    metalness: 0.76,
    roughness: 0.36,
  });

  const bezelMat = new THREE.MeshStandardMaterial({
    color: 0x070a12,
    metalness: 0.3,
    roughness: 0.22,
  });

  // Base deck
  const baseW = 3.5;
  const baseH = 0.13;
  const baseD = 2.38;
  const baseMesh = new THREE.Mesh(
    new RoundedBoxGeometry(baseW, baseH, baseD, 4, 0.05),
    aluminumMat
  );
  baseMesh.position.set(0, -0.52, 0);
  laptop.add(baseMesh);

  // Subtle glowing bottom edge strip (futuristic accent underglow)
  const edgeStrip = new THREE.Mesh(
    new THREE.BoxGeometry(baseW - 0.35, 0.014, 0.014),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.55 })
  );
  edgeStrip.position.set(0, -0.585, baseD / 2 - 0.02);
  laptop.add(edgeStrip);

  // Keyboard well
  const kbTex = createKeyboardTexture();
  const kbMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(3.02, 1.18),
    new THREE.MeshStandardMaterial({
      map: kbTex,
      roughness: 0.48,
      metalness: 0.22,
      emissive: new THREE.Color(0x1f4d7a),
      emissiveMap: kbTex,
      emissiveIntensity: 0.38,
    })
  );
  kbMesh.rotation.x = -Math.PI / 2;
  kbMesh.position.set(0, -0.453, -0.32);
  laptop.add(kbMesh);

  // Trackpad
  const tpTex = createTrackpadTexture();
  const tpMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(1.16, 0.72),
    new THREE.MeshStandardMaterial({
      map: tpTex,
      roughness: 0.24,
      metalness: 0.55,
    })
  );
  tpMesh.rotation.x = -Math.PI / 2;
  tpMesh.position.set(0, -0.453, 0.71);
  laptop.add(tpMesh);

  // Speaker grille accent lines flanking keyboard
  const grilleGeo = new THREE.PlaneGeometry(0.14, 1.12);
  const grilleMat = new THREE.MeshBasicMaterial({
    color: 0x090c14,
    transparent: true,
    opacity: 0.85,
  });
  [-1.63, 1.63].forEach((gx) => {
    const grille = new THREE.Mesh(grilleGeo, grilleMat);
    grille.rotation.x = -Math.PI / 2;
    grille.position.set(gx, -0.453, -0.32);
    laptop.add(grille);
  });

  // Hinge barrel
  const hingeMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055, 0.055, 2.75, 20),
    aluminumDarkMat
  );
  hingeMesh.rotation.z = Math.PI / 2;
  hingeMesh.position.set(0, -0.45, -1.16);
  laptop.add(hingeMesh);

  // Lid pivot at hinge (negative rotation.x opens lid backward)
  const lidPivot = new THREE.Group();
  lidPivot.position.set(0, -0.45, -1.16);
  lidPivot.rotation.x = -0.22;
  laptop.add(lidPivot);

  const lidW = 3.5;
  const lidH = 2.26;
  const lidT = 0.085;

  const lidShell = new THREE.Mesh(
    new RoundedBoxGeometry(lidW, lidH, lidT, 4, 0.04),
    aluminumMat
  );
  lidShell.position.set(0, lidH / 2 + 0.02, -0.01);
  lidPivot.add(lidShell);

  // Glass bezel plate
  const bezelMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(lidW - 0.14, lidH - 0.14),
    bezelMat
  );
  bezelMesh.position.set(0, lidH / 2 + 0.02, lidT / 2 - 0.008);
  lidPivot.add(bezelMesh);

  // Active glowing screen
  const { texture: screenTex, updateCursor } = createScreenTexture();
  const screenMat = new THREE.MeshStandardMaterial({
    map: screenTex,
    emissive: new THREE.Color(0xffffff),
    emissiveMap: screenTex,
    emissiveIntensity: 0.72,
    roughness: 0.16,
    metalness: 0.1,
  });
  const screenMesh = new THREE.Mesh(new THREE.PlaneGeometry(lidW - 0.34, lidH - 0.34), screenMat);
  screenMesh.position.set(0, lidH / 2 + 0.02, lidT / 2 - 0.004);
  lidPivot.add(screenMesh);

  // Tiny camera LED dot
  const camDot = new THREE.Mesh(
    new THREE.CircleGeometry(0.016, 16),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
  );
  camDot.position.set(0, lidH - 0.06, lidT / 2 - 0.003);
  lidPivot.add(camDot);

  // Subtle glowing emblem on back of lid
  const backEmblem = new THREE.Mesh(
    new THREE.RingGeometry(0.16, 0.22, 6),
    new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.48,
      side: THREE.DoubleSide,
    })
  );
  backEmblem.rotation.y = Math.PI;
  backEmblem.position.set(0, lidH / 2 + 0.04, -lidT / 2 - 0.012);
  lidPivot.add(backEmblem);

  // Screen bounce light illuminating the keyboard deck
  const screenLight = new THREE.PointLight(0x52c7ff, 2.8, 5.2, 1.8);
  screenLight.position.set(0, 1.15, 0.9);
  lidPivot.add(screenLight);

  // Soft shadow disc underneath laptop
  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = 256;
  shadowCanvas.height = 256;
  const sCtx = shadowCanvas.getContext('2d');
  const sGrad = sCtx.createRadialGradient(128, 128, 12, 128, 128, 118);
  sGrad.addColorStop(0, 'rgba(56, 189, 248, 0.26)');
  sGrad.addColorStop(0.55, 'rgba(129, 140, 248, 0.1)');
  sGrad.addColorStop(1, 'rgba(5, 6, 11, 0)');
  sCtx.fillStyle = sGrad;
  sCtx.fillRect(0, 0, 256, 256);

  const glowDisc = new THREE.Mesh(
    new THREE.PlaneGeometry(5.6, 3.6),
    new THREE.MeshBasicMaterial({
      map: new THREE.CanvasTexture(shadowCanvas),
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  glowDisc.rotation.x = -Math.PI / 2;
  glowDisc.position.set(0, -1.25, 0);
  heroRig.add(glowDisc);

  // Orbiting Rings System
  const orbitCenter = new THREE.Group();
  orbitCenter.position.set(0, 0.22, 0);
  heroRig.add(orbitCenter);

  const ringConfigs = [
    { radius: 2.65, tiltX: 1.24, tiltZ: 0.28, speed: 0.34, color: 0x38bdf8, opacity: 0.32 },
    { radius: 3.15, tiltX: 1.38, tiltZ: -0.34, speed: -0.23, color: 0x818cf8, opacity: 0.24 },
    { radius: 3.55, tiltX: 1.06, tiltZ: 0.12, speed: 0.17, color: 0xa78bfa, opacity: 0.18 },
  ];

  const ringGroups = ringConfigs.map((cfg) => {
    const group = new THREE.Group();
    group.rotation.set(cfg.tiltX, 0, cfg.tiltZ);
    orbitCenter.add(group);

    const torus = new THREE.Mesh(
      new THREE.TorusGeometry(cfg.radius, 0.008, 12, 120),
      new THREE.MeshBasicMaterial({
        color: cfg.color,
        transparent: true,
        opacity: cfg.opacity,
        depthWrite: false,
      })
    );
    group.add(torus);

    // Small glowing satellite beacons traveling on each ring
    for (let s = 0; s < 2; s++) {
      const sat = new THREE.Mesh(
        new THREE.SphereGeometry(0.045, 12, 12),
        new THREE.MeshBasicMaterial({ color: cfg.color })
      );
      const a = s * Math.PI + 0.6;
      sat.position.set(Math.cos(a) * cfg.radius, Math.sin(a) * cfg.radius, 0);
      group.add(sat);
    }

    return { group, cfg };
  });

  // Create DOM skill pills orbiting along the 3 rings
  skillsLayerEl.innerHTML = '';
  const ringCounts = [0, 0, 0];
  skills.forEach((s) => {
    ringCounts[s.ring % 3] += 1;
  });
  const ringSeen = [0, 0, 0];

  let orbitPaused = false;
  const skillNodes = skills.map((skill) => {
    const ringIndex = skill.ring % 3;
    const count = Math.max(ringCounts[ringIndex], 1);
    const slot = ringSeen[ringIndex]++;
    const baseAngle = (slot / count) * Math.PI * 2 + ringIndex * 0.7;

    const pill = document.createElement('span');
    pill.className = 'skill-pill';
    pill.style.setProperty('--skill-color', skill.color);
    pill.innerHTML = `<span class="skill-pill__dot" aria-hidden="true"></span><span>${skill.name}</span>`;
    pill.addEventListener('pointerenter', () => {
      orbitPaused = true;
    });
    pill.addEventListener('pointerleave', () => {
      orbitPaused = false;
    });
    skillsLayerEl.appendChild(pill);

    // Anchor object inside the 3D ring so projections match ring tilt + mouse tilt
    const anchor = new THREE.Object3D();
    const { radius } = ringConfigs[ringIndex];
    anchor.position.set(Math.cos(baseAngle) * radius, Math.sin(baseAngle) * radius, 0);
    ringGroups[ringIndex].group.add(anchor);

    return { pill, anchor, ringIndex, baseAngle };
  });

  // Ambient dust particles
  const particleCount = 130;
  const pPositions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i++) {
    const r = 3.2 + Math.random() * 6.5;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    pPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    pPositions[i * 3 + 1] = (Math.random() - 0.5) * 6.2;
    pPositions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta) - 2;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
  const pMat = new THREE.PointsMaterial({
    color: 0x9bc7ff,
    size: 0.032,
    transparent: true,
    opacity: 0.48,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const particles = new THREE.Points(pGeo, pMat);
  scene.add(particles);

  // State & input
  const pointerTarget = { x: 0, y: 0 };
  const pointerSmooth = { x: 0, y: 0 };
  let scrollProgress = 0;
  let stageWidth = 1;
  let stageHeight = 1;
  let isVisible = true;
  let orbitTime = 0;
  let rafId = 0;
  let lastTs = performance.now();

  const tempVec = new THREE.Vector3();

  function onPointerMove(e) {
    const x = (e.clientX / window.innerWidth) * 2 - 1;
    const y = (e.clientY / window.innerHeight) * 2 - 1;
    pointerTarget.x = Math.max(-1, Math.min(1, x));
    pointerTarget.y = Math.max(-1, Math.min(1, y));
  }

  function resize() {
    const rect = stageEl.getBoundingClientRect();
    stageWidth = Math.max(rect.width, 1);
    stageHeight = Math.max(rect.height, 1);
    renderer.setSize(stageWidth, stageHeight, false);
    camera.aspect = stageWidth / stageHeight;

    const isDesktop = window.innerWidth >= 960;
    if (isDesktop) {
      const aspectShift = Math.min(Math.max(camera.aspect * 1.12, 1.45), 2.35);
      heroRig.position.set(aspectShift, 0.02, 0);
      heroRig.scale.setScalar(stageWidth < 1200 ? 0.88 : 0.98);
      camera.position.set(0, 1.25, 9.6);
    } else {
      heroRig.position.set(0, 0.05, 0);
      heroRig.scale.setScalar(stageWidth < 480 ? 0.62 : 0.74);
      camera.position.set(0, 1.05, 8.9);
    }

    camera.updateProjectionMatrix();
  }

  function projectSkills() {
    heroRig.updateMatrixWorld(true);
    const halfW = stageWidth * 0.5;
    const halfH = stageHeight * 0.5;

    for (let i = 0; i < skillNodes.length; i++) {
      const node = skillNodes[i];
      node.anchor.getWorldPosition(tempVec);
      const worldZ = tempVec.z;
      tempVec.project(camera);

      // Keep projected pills cleanly inside stage bounds
      const px = tempVec.x * halfW + halfW;
      const py = -tempVec.y * halfH + halfH;

      const depthNorm = THREE.MathUtils.clamp((worldZ + 3.4) / 6.8, 0, 1);
      const scale = 0.74 + depthNorm * 0.34;
      const opacity = 0.36 + depthNorm * 0.64;
      const zIdx = Math.round(10 + depthNorm * 40);

      node.pill.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) translate(-50%, -50%) scale(${scale.toFixed(3)})`;
      node.pill.style.opacity = opacity.toFixed(3);
      node.pill.style.zIndex = String(zIdx);
    }
  }

  function renderFrame(ts) {
    rafId = requestAnimationFrame(renderFrame);
    if (!isVisible) {
      lastTs = ts;
      return;
    }

    const dt = Math.min((ts - lastTs) / 1000, 0.05);
    lastTs = ts;
    const elapsed = ts * 0.001;

    if (!orbitPaused && !reducedMotion) {
      orbitTime += dt;
    }

    // Smooth mouse-follow damping
    const damp = reducedMotion ? 1 : 0.065;
    pointerSmooth.x += (pointerTarget.x - pointerSmooth.x) * damp;
    pointerSmooth.y += (pointerTarget.y - pointerSmooth.y) * damp;

    const floatY = reducedMotion ? 0 : Math.sin(elapsed * 1.25) * 0.14;
    const idleYaw = reducedMotion ? -0.32 : Math.sin(elapsed * 0.52) * 0.08 - 0.28;
    const idlePitch = reducedMotion ? 0.08 : Math.cos(elapsed * 0.45) * 0.03 + 0.08;

    // Laptop tracks pointer smoothly
    laptop.position.y = floatY - scrollProgress * 0.75;
    laptop.rotation.y = idleYaw + pointerSmooth.x * 0.48;
    laptop.rotation.x = idlePitch + pointerSmooth.y * 0.22;
    laptop.rotation.z = -pointerSmooth.x * 0.06;

    // Orbit rings gently follow subtle fraction of mouse tilt
    orbitCenter.position.y = 0.22 + floatY * 0.65 - scrollProgress * 0.45;
    orbitCenter.rotation.y = pointerSmooth.x * 0.16;
    orbitCenter.rotation.x = pointerSmooth.y * 0.1;

    ringGroups.forEach(({ group, cfg }) => {
      group.rotation.z = cfg.tiltZ + orbitTime * cfg.speed;
    });

    // Subtle dust drift
    if (!reducedMotion) {
      particles.rotation.y = elapsed * 0.03 + pointerSmooth.x * 0.08;
      particles.rotation.x = pointerSmooth.y * 0.04;
    }

    // Animate blinking terminal cursor on screen
    updateCursor(elapsed);

    renderer.render(scene, camera);
    projectSkills();
  }

  // Pause rendering when hero is scrolled out of view
  const intersectionObserver = new IntersectionObserver(
    ([entry]) => {
      isVisible = entry.isIntersecting;
    },
    { threshold: 0.01 }
  );
  intersectionObserver.observe(stageEl);

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(stageEl);

  window.addEventListener('pointermove', onPointerMove, { passive: true });
  resize();
  rafId = requestAnimationFrame(renderFrame);

  return {
    updateScroll(progress) {
      scrollProgress = THREE.MathUtils.clamp(progress, 0, 1.5);
    },
    dispose() {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      intersectionObserver.disconnect();
      resizeObserver.disconnect();
      renderer.dispose();
    },
  };
}
