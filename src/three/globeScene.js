import * as THREE from 'three';

/**
 * Simplified continent outlines [lng, lat] for procedural dot-matrix globe rendering.
 * Zero external image dependencies or CORS risk.
 */
const LAND_POLYGONS = [
  // North America
  [
    [-168, 66], [-152, 70], [-132, 70], [-112, 68], [-94, 62], [-82, 54],
    [-64, 58], [-55, 50], [-66, 44], [-75, 36], [-80, 26], [-84, 30],
    [-96, 28], [-96, 19], [-88, 19], [-84, 10], [-78, 8], [-82, 8],
    [-92, 14], [-104, 19], [-110, 28], [-117, 32], [-124, 40], [-126, 50],
    [-138, 58], [-156, 58], [-166, 62],
  ],
  // Greenland
  [
    [-52, 60], [-42, 61], [-30, 68], [-18, 76], [-24, 82], [-52, 82], [-64, 76], [-56, 68],
  ],
  // South America
  [
    [-78, 9], [-66, 11], [-50, 1], [-35, -6], [-39, -15], [-42, -23],
    [-52, -34], [-64, -42], [-68, -55], [-74, -52], [-73, -38], [-71, -18],
    [-81, -5], [-79, 2],
  ],
  // Europe (mainland)
  [
    [-9, 37], [-9, 43], [-2, 43], [-5, 48], [2, 51], [8, 54], [10, 58],
    [5, 62], [12, 66], [24, 70], [32, 69], [32, 60], [28, 54], [30, 46],
    [24, 42], [19, 40], [16, 44], [12, 42], [8, 44], [3, 42], [0, 38], [-5, 36],
  ],
  // UK & Ireland
  [[-10, 52], [-5, 50], [1, 51], [1, 55], [-3, 58], [-7, 57], [-10, 54]],
  // Africa
  [
    [-17, 15], [-16, 28], [-6, 36], [10, 37], [15, 32], [25, 32], [33, 31],
    [39, 22], [43, 12], [51, 11], [48, 2], [41, -6], [40, -16], [35, -24],
    [28, -33], [18, -34], [14, -22], [12, -8], [9, 4], [2, 6], [-8, 5], [-16, 11],
  ],
  // Madagascar
  [[44, -25], [47, -25], [50, -15], [49, -12], [44, -18]],
  // Asia + Middle East + India
  [
    [26, 41], [35, 42], [42, 46], [52, 52], [60, 68], [76, 73], [104, 76],
    [136, 72], [168, 66], [170, 58], [154, 58], [142, 52], [134, 42], [128, 35],
    [122, 40], [122, 31], [120, 24], [112, 22], [106, 20], [109, 12], [104, 2],
    [100, 14], [96, 16], [90, 22], [84, 18], [79, 8], [74, 12], [70, 22],
    [60, 25], [55, 22], [44, 13], [36, 28], [35, 35], [27, 37],
  ],
  // Japan
  [[130, 31], [134, 34], [140, 35], [145, 43], [141, 44], [136, 37], [131, 34]],
  // Indonesia / Maritime SE Asia
  [[96, 5], [105, -6], [118, -8], [120, -2], [108, 2], [99, 6]],
  // Australia
  [
    [114, -22], [122, -17], [131, -12], [142, -11], [150, -22], [153, -28],
    [149, -37], [140, -38], [132, -32], [122, -34], [115, -34], [113, -26],
  ],
  // New Zealand
  [[167, -46], [173, -42], [178, -37], [174, -35], [172, -41], [168, -45]],
];

function pointInPolygon(lng, lat, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0];
    const yi = poly[i][1];
    const xj = poly[j][0];
    const yj = poly[j][1];

    const intersect = yi > lat !== yj > lat && lng < ((xj - xi) * (lat - yi)) / (yj - yi + 1e-9) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function isLand(lng, lat) {
  for (let i = 0; i < LAND_POLYGONS.length; i++) {
    if (pointInPolygon(lng, lat, LAND_POLYGONS[i])) return true;
  }
  return false;
}

function latLngToVector3(lat, lng, radius) {
  const phi = THREE.MathUtils.degToRad(90 - lat);
  const theta = THREE.MathUtils.degToRad(lng + 180);
  const x = -radius * Math.sin(phi) * Math.cos(theta);
  const z = radius * Math.sin(phi) * Math.sin(theta);
  const y = radius * Math.cos(phi);
  return new THREE.Vector3(x, y, z);
}

/**
 * Initializes the interactive Contact 3D Globe.
 */
export function initGlobeScene({ stageEl, canvasEl, homeCoords, hubs, reducedMotion }) {
  if (!stageEl || !canvasEl) {
    return { dispose: () => {} };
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
    return { dispose: () => {} };
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 40);
  camera.position.set(0, 0.35, 5.15);

  const globeRadius = 1.65;

  // Lighting
  scene.add(new THREE.AmbientLight(0x88a4e6, 0.6));
  const key = new THREE.DirectionalLight(0xbbe7ff, 1.3);
  key.position.set(4, 3, 5);
  scene.add(key);

  const rim = new THREE.DirectionalLight(0x818cf8, 0.9);
  rim.position.set(-4, -2, -4);
  scene.add(rim);

  // Rotating globe group
  const globeGroup = new THREE.Group();
  scene.add(globeGroup);

  // Orient initially so homeCoords faces the viewer
  const initialYaw = THREE.MathUtils.degToRad(-90 - homeCoords.lng);
  const initialPitch = THREE.MathUtils.clamp(THREE.MathUtils.degToRad(homeCoords.lat * 0.55), -0.45, 0.45);
  globeGroup.rotation.set(initialPitch, initialYaw, 0);

  // Dark inner sphere
  const sphereGeo = new THREE.SphereGeometry(globeRadius - 0.015, 64, 64);
  const sphereMat = new THREE.MeshStandardMaterial({
    color: 0x070c1a,
    roughness: 0.72,
    metalness: 0.25,
    emissive: new THREE.Color(0x061126),
    emissiveIntensity: 0.65,
  });
  globeGroup.add(new THREE.Mesh(sphereGeo, sphereMat));

  // Faint wireframe graticule rings
  const gridMat = new THREE.LineBasicMaterial({
    color: 0x3b5998,
    transparent: true,
    opacity: 0.16,
  });

  [-60, -30, 0, 30, 60].forEach((lat) => {
    const r = Math.cos(THREE.MathUtils.degToRad(lat)) * globeRadius;
    const y = Math.sin(THREE.MathUtils.degToRad(lat)) * globeRadius;
    const pts = [];
    for (let i = 0; i <= 72; i++) {
      const a = (i / 72) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r));
    }
    globeGroup.add(new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), gridMat));
  });

  for (let lng = 0; lng < 180; lng += 30) {
    const pts = [];
    const theta = THREE.MathUtils.degToRad(lng);
    for (let i = 0; i <= 72; i++) {
      const a = (i / 72) * Math.PI * 2;
      const x = Math.sin(a) * Math.cos(theta) * globeRadius;
      const y = Math.cos(a) * globeRadius;
      const z = Math.sin(a) * Math.sin(theta) * globeRadius;
      pts.push(new THREE.Vector3(x, y, z));
    }
    globeGroup.add(new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), gridMat));
  }

  // Fibonacci-sphere dot-matrix continents
  const totalSamples = 4600;
  const landPositions = [];
  const landColors = [];
  const colorA = new THREE.Color('#38bdf8');
  const colorB = new THREE.Color('#818cf8');
  const tmpColor = new THREE.Color();
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));

  for (let i = 0; i < totalSamples; i++) {
    const y = 1 - (i / (totalSamples - 1)) * 2;
    const radAtY = Math.sqrt(1 - y * y);
    const phi = goldenAngle * i;
    const x = Math.cos(phi) * radAtY;
    const z = Math.sin(phi) * radAtY;

    const lat = THREE.MathUtils.radToDeg(Math.asin(y));
    const lng = THREE.MathUtils.radToDeg(Math.atan2(-z, x));

    if (isLand(lng, lat)) {
      const px = x * (globeRadius + 0.012);
      const py = y * (globeRadius + 0.012);
      const pz = z * (globeRadius + 0.012);
      landPositions.push(px, py, pz);

      const mix = THREE.MathUtils.clamp((lat + 50) / 110, 0, 1);
      tmpColor.lerpColors(colorB, colorA, mix);
      landColors.push(tmpColor.r, tmpColor.g, tmpColor.b);
    }
  }

  const dotGeo = new THREE.BufferGeometry();
  dotGeo.setAttribute('position', new THREE.Float32BufferAttribute(landPositions, 3));
  dotGeo.setAttribute('color', new THREE.Float32BufferAttribute(landColors, 3));
  const dotMat = new THREE.PointsMaterial({
    size: 0.036,
    vertexColors: true,
    transparent: true,
    opacity: 0.92,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  globeGroup.add(new THREE.Points(dotGeo, dotMat));

  // Fresnel Atmospheric Glow Shader
  const atmosphereMat = new THREE.ShaderMaterial({
    uniforms: {
      uColorInner: { value: new THREE.Color('#38bdf8') },
      uColorOuter: { value: new THREE.Color('#6366f1') },
    },
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vViewDir = normalize(-mvPos.xyz);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      uniform vec3 uColorInner;
      uniform vec3 uColorOuter;
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        float rim = 1.0 - max(dot(vNormal, -vViewDir), 0.0);
        float intensity = pow(rim, 3.2) * 0.95;
        vec3 col = mix(uColorOuter, uColorInner, pow(rim, 1.4));
        gl_FragColor = vec4(col, intensity);
      }
    `,
    side: THREE.BackSide,
    blending: THREE.AdditiveBlending,
    transparent: true,
    depthWrite: false,
  });
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(globeRadius * 1.16, 48, 48), atmosphereMat));

  // Home marker + animated pulse rings
  const homePos = latLngToVector3(homeCoords.lat, homeCoords.lng, globeRadius + 0.025);
  const homePin = new THREE.Mesh(
    new THREE.SphereGeometry(0.055, 16, 16),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
  );
  homePin.position.copy(homePos);
  globeGroup.add(homePin);

  const pulseRings = [];
  for (let i = 0; i < 2; i++) {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.065, 0.088, 32),
      new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.7,
        depthWrite: false,
      })
    );
    ring.position.copy(homePos);
    ring.lookAt(homePos.clone().multiplyScalar(2));
    globeGroup.add(ring);
    pulseRings.push({ ring, phase: i * 0.5 });
  }

  // Hub markers & animated great-circle arcs
  const arcTravelers = [];
  hubs.forEach((hub, idx) => {
    const destPos = latLngToVector3(hub.lat, hub.lng, globeRadius + 0.02);

    const marker = new THREE.Mesh(
      new THREE.SphereGeometry(0.032, 12, 12),
      new THREE.MeshBasicMaterial({ color: idx % 2 === 0 ? 0xa78bfa : 0x34d399 })
    );
    marker.position.copy(destPos);
    globeGroup.add(marker);

    const mid = homePos.clone().add(destPos).multiplyScalar(0.5);
    const dist = homePos.distanceTo(destPos);
    mid.normalize().multiplyScalar(globeRadius + 0.28 + dist * 0.26);

    const curve = new THREE.QuadraticBezierCurve3(homePos, mid, destPos);
    const arcGeo = new THREE.BufferGeometry().setFromPoints(curve.getPoints(48));
    const arcMat = new THREE.LineBasicMaterial({
      color: idx % 2 === 0 ? 0x38bdf8 : 0x818cf8,
      transparent: true,
      opacity: 0.34,
      blending: THREE.AdditiveBlending,
    });
    globeGroup.add(new THREE.Line(arcGeo, arcMat));

    // Traveling glowing pulse dot along each arc
    const traveler = new THREE.Mesh(
      new THREE.SphereGeometry(0.028, 10, 10),
      new THREE.MeshBasicMaterial({ color: 0xe0f2fe })
    );
    globeGroup.add(traveler);
    arcTravelers.push({
      curve,
      traveler,
      speed: 0.22 + (idx % 3) * 0.07,
      offset: idx * 0.19,
    });
  });

  // Pointer drag + inertia state
  let isDragging = false;
  let lastX = 0;
  let lastY = 0;
  let velX = 0;
  let velY = 0;
  let isVisible = true;
  let rafId = 0;
  let lastTs = performance.now();

  function onPointerDown(e) {
    isDragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
    velX = 0;
    velY = 0;
    stageEl.classList.add('is-dragging');
    stageEl.setPointerCapture?.(e.pointerId);
  }

  function onPointerMove(e) {
    if (!isDragging) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;

    const sensitivity = 0.0065;
    velX = dx * sensitivity;
    velY = dy * sensitivity;
    globeGroup.rotation.y += velX;
    globeGroup.rotation.x = THREE.MathUtils.clamp(globeGroup.rotation.x + velY, -1.05, 1.05);
  }

  function onPointerUp(e) {
    if (!isDragging) return;
    isDragging = false;
    stageEl.classList.remove('is-dragging');
    stageEl.releasePointerCapture?.(e.pointerId);
  }

  function resize() {
    const rect = stageEl.getBoundingClientRect();
    const w = Math.max(rect.width, 1);
    const h = Math.max(rect.height, 1);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.position.z = w < 400 ? 5.65 : 5.05;
    camera.updateProjectionMatrix();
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

    if (!isDragging) {
      velX *= 0.93;
      velY *= 0.93;
      const autoSpin = reducedMotion ? 0 : 0.11 * dt;
      globeGroup.rotation.y += velX + autoSpin;
      globeGroup.rotation.x = THREE.MathUtils.clamp(globeGroup.rotation.x + velY, -1.05, 1.05);
    }

    // Pulse home beacon rings
    pulseRings.forEach(({ ring, phase }) => {
      const cycle = ((elapsed * 0.65) + phase) % 1;
      const s = 1 + cycle * 2.2;
      ring.scale.setScalar(s);
      ring.material.opacity = (1 - cycle) * 0.72;
    });

    // Move arc light pulses
    if (!reducedMotion) {
      arcTravelers.forEach(({ curve, traveler, speed, offset }) => {
        const t = (elapsed * speed + offset) % 1;
        curve.getPoint(t, traveler.position);
      });
    }

    renderer.render(scene, camera);
  }

  const intersectionObserver = new IntersectionObserver(
    ([entry]) => {
      isVisible = entry.isIntersecting;
    },
    { threshold: 0.01 }
  );
  intersectionObserver.observe(stageEl);

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(stageEl);

  stageEl.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);

  resize();
  rafId = requestAnimationFrame(renderFrame);

  return {
    dispose() {
      cancelAnimationFrame(rafId);
      stageEl.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      intersectionObserver.disconnect();
      resizeObserver.disconnect();
      renderer.dispose();
    },
  };
}
