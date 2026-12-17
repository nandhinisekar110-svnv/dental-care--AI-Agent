import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

interface ToothHeroCanvasProps {
  theme: 'dark' | 'light';
}

function detectSoftwareGl(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

/**
 * Builds an anatomical molar crown with 4 distinct rounded cusps,
 * smooth central fossa, cruciate grooves, and a tapered cervical neck.
 */
function buildMolarCrownGeometry(): THREE.BufferGeometry {
  const uSegs = 104;
  const vSegs = 68;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let iv = 0; iv <= vSegs; iv++) {
    const v = iv / vSegs;
    const phi = v * Math.PI;

    for (let iu = 0; iu <= uSegs; iu++) {
      const u = iu / uSegs;
      const theta = u * Math.PI * 2;

      // Squircle horizontal footprint (4 rounded molar lobes)
      const cornerFactor = Math.cos(4 * (theta - Math.PI / 4));
      const squircle = 1.0 + 0.135 * cornerFactor;

      const xAspect = 1.08;
      const zAspect = 0.96;

      let r = Math.sin(phi) * squircle;
      let y = Math.cos(phi);

      if (v < 0.48) {
        const rFrac = Math.sin(phi) / Math.sin(0.48 * Math.PI);
        const sin2 = Math.sin(2 * theta);
        const cuspMask = sin2 * sin2;

        const cuspRidge = Math.exp(-Math.pow((rFrac - 0.62) / 0.27, 2));
        const centralFossa = -0.22 * Math.exp(-Math.pow(rFrac / 0.34, 2));
        const groove = -0.07 * (1 - cuspMask) * Math.exp(-Math.pow((rFrac - 0.56) / 0.36, 2));
        const organic = 0.04 * Math.sin(theta + 0.5) * cuspRidge;

        y = 0.54 + 0.38 * cuspMask * cuspRidge + centralFossa + groove + organic;
        const rimBlend = Math.pow(rFrac, 3);
        y = THREE.MathUtils.lerp(y, Math.cos(0.48 * Math.PI) * 0.92 + 0.26, rimBlend * 0.38);
        r = rFrac * squircle * 0.97;
      } else {
        const sideT = (v - 0.48) / 0.52;
        const bulge = Math.sin(sideT * Math.PI * 0.72);
        const neckTaper = THREE.MathUtils.lerp(0.97, 0.67, Math.pow(sideT, 1.35));
        r = squircle * (neckTaper + 0.145 * bulge);

        const topY = Math.cos(0.48 * Math.PI) * 0.92 + 0.26;
        y = THREE.MathUtils.lerp(topY, -0.56, Math.pow(sideT, 0.92));
        y += 0.055 * Math.cos(2 * theta) * Math.sin(sideT * Math.PI);
      }

      const px = r * Math.cos(theta) * xAspect;
      const pz = r * Math.sin(theta) * zAspect;

      positions.push(px, y, pz);
      uvs.push(u, v);
    }
  }

  for (let iv = 0; iv < vSegs; iv++) {
    for (let iu = 0; iu < uSegs; iu++) {
      const a = iv * (uSegs + 1) + iu;
      const b = a + uSegs + 1;
      const c = a + 1;
      const d = b + 1;
      indices.push(a, b, c);
      indices.push(c, b, d);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

/**
 * Builds a smooth tapered molar root along a 3D spline with a rounded apex cap.
 */
function buildCurvedRootGeometry(
  curve: THREE.CatmullRomCurve3,
  baseRadius: number,
  tipRadius: number,
): THREE.BufferGeometry {
  const tubularSegs = 48;
  const radialSegs = 28;
  const frames = curve.computeFrenetFrames(tubularSegs, false);

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const point = new THREE.Vector3();
  const normal = new THREE.Vector3();
  const binormal = new THREE.Vector3();

  for (let i = 0; i <= tubularSegs; i++) {
    const t = i / tubularSegs;
    curve.getPointAt(t, point);

    let radius = THREE.MathUtils.lerp(baseRadius, tipRadius, Math.pow(t, 0.85));
    if (t > 0.92) {
      const capT = (t - 0.92) / 0.08;
      radius *= Math.sqrt(Math.max(0, 1 - capT * capT));
    }

    const N = frames.normals[i];
    const B = frames.binormals[i];

    for (let j = 0; j <= radialSegs; j++) {
      const u = j / radialSegs;
      const angle = u * Math.PI * 2;
      const sin = Math.sin(angle);
      const cos = -Math.cos(angle);

      const rx = radius * 0.92;
      const rz = radius * 1.12;

      normal.copy(N).multiplyScalar(cos * rx);
      binormal.copy(B).multiplyScalar(sin * rz);

      positions.push(
        point.x + normal.x + binormal.x,
        point.y + normal.y + binormal.y,
        point.z + normal.z + binormal.z,
      );
      uvs.push(u, t);
    }
  }

  for (let i = 0; i < tubularSegs; i++) {
    for (let j = 0; j < radialSegs; j++) {
      const a = i * (radialSegs + 1) + j;
      const b = (i + 1) * (radialSegs + 1) + j;
      const c = (i + 1) * (radialSegs + 1) + (j + 1);
      const d = i * (radialSegs + 1) + (j + 1);
      indices.push(a, b, d);
      indices.push(b, c, d);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

/**
 * Creates a soft warm cream & gold radial backdrop glow texture.
 */
function createWarmGlowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(255, 248, 239, 0.95)');
  grad.addColorStop(0.32, 'rgba(246, 224, 186, 0.65)');
  grad.addColorStop(0.62, 'rgba(214, 166, 106, 0.22)');
  grad.addColorStop(1, 'rgba(255, 248, 239, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/**
 * Creates a soft radial contact shadow texture beneath the floating molar.
 */
function createShadowTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(56, 33, 20, 0.28)');
  grad.addColorStop(0.45, 'rgba(169, 111, 54, 0.14)');
  grad.addColorStop(1, 'rgba(255, 248, 239, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/**
 * Creates an elegant 4-point star sparkle texture for particles.
 */
function createSparkleTexture(): THREE.CanvasTexture {
  const size = 96;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const c = size / 2;

  // Soft outer halo
  const halo = ctx.createRadialGradient(c, c, 0, c, c, c * 0.85);
  halo.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
  halo.addColorStop(0.25, 'rgba(255, 241, 214, 0.55)');
  halo.addColorStop(0.65, 'rgba(214, 166, 106, 0.12)');
  halo.addColorStop(1, 'rgba(214, 166, 106, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, size, size);

  // Crisp 4-point diamond flare
  ctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
  ctx.beginPath();
  ctx.moveTo(c, c - 36);
  ctx.quadraticCurveTo(c + 4, c - 4, c + 36, c);
  ctx.quadraticCurveTo(c + 4, c + 4, c, c + 36);
  ctx.quadraticCurveTo(c - 4, c + 4, c - 36, c);
  ctx.quadraticCurveTo(c - 4, c - 4, c, c - 36);
  ctx.closePath();
  ctx.fill();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function ToothHeroCanvas({ theme }: ToothHeroCanvasProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const themeRef = useRef(theme);
  const [webglFailed, setWebglFailed] = useState(false);

  const sceneRefs = useRef<{
    scene: THREE.Scene;
    glowMat: THREE.MeshBasicMaterial;
    warmRimLight: THREE.PointLight;
  } | null>(null);

  useEffect(() => {
    themeRef.current = theme;
    const refs = sceneRefs.current;
    if (!refs) return;
    const bgHex = theme === 'dark' ? 0x160d08 : 0xfff8ef;
    refs.scene.background = new THREE.Color(bgHex);
    refs.scene.fog = new THREE.FogExp2(bgHex, 0.032);
    refs.glowMat.opacity = theme === 'dark' ? 0.34 : 0.92;
    refs.warmRimLight.intensity = theme === 'dark' ? 8.5 : 6.5;
  }, [theme]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isSoftwareGl = detectSoftwareGl();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: false,
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const canvas = renderer.domElement;
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    container.appendChild(canvas);

    // Cream #FFF8EF (light) / Dark Chocolate #160D08 (dark) hero background
    const initialBg = themeRef.current === 'dark' ? 0x160d08 : 0xfff8ef;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(initialBg);
    scene.fog = new THREE.FogExp2(initialBg, 0.032);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTexture = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTexture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(35, width / height, 0.1, 100);
    camera.position.set(0, 0.15, 7.6);

    // Soft Warm 3-Point Studio Lighting
    const hemiLight = new THREE.HemisphereLight(0xfffaf3, 0xd8b489, 1.05);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff4e2, 2.35);
    keyLight.position.set(4.5, 6.2, 5.2);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.width = 1024;
      keyLight.shadow.mapSize.height = 1024;
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 20;
      const d = 4.5;
      keyLight.shadow.camera.left = -d;
      keyLight.shadow.camera.right = d;
      keyLight.shadow.camera.top = d;
      keyLight.shadow.camera.bottom = -d;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xfbe6c8, 0.95);
    fillLight.position.set(-4.8, 2.2, 3.6);
    scene.add(fillLight);

    const warmRimLight = new THREE.PointLight(
      0xd6a66a,
      themeRef.current === 'dark' ? 8.5 : 6.5,
      16,
      1.4,
    );
    warmRimLight.position.set(-2.4, 2.0, -3.2);
    scene.add(warmRimLight);

    // Hero Showcase Assembly (centered around the tooth anchor)
    const heroRig = new THREE.Group();
    scene.add(heroRig);

    // Subtle Cream-Gold Glow Backdrop Plane behind the tooth
    const glowTex = createWarmGlowTexture();
    const glowMat = new THREE.MeshBasicMaterial({
      map: glowTex,
      transparent: true,
      opacity: themeRef.current === 'dark' ? 0.34 : 0.92,
      depthWrite: false,
    });
    const glowPlane = new THREE.Mesh(new THREE.PlaneGeometry(6.8, 6.8), glowMat);
    glowPlane.position.set(0, 0.05, -2.1);
    heroRig.add(glowPlane);

    sceneRefs.current = { scene, glowMat, warmRimLight };

    // Soft Grounding Contact Shadow beneath the floating tooth
    const shadowTex = createShadowTexture();
    const contactShadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity: 0.75,
      depthWrite: false,
    });
    const contactShadow = new THREE.Mesh(new THREE.PlaneGeometry(3.3, 1.55), contactShadowMat);
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.set(0, -1.92, -0.1);
    heroRig.add(contactShadow);

    // Subtle Shadow-Receiving Ground Disc (for real directional shadows)
    const groundReceiverGeo = new THREE.CircleGeometry(3.2, 48);
    const groundReceiverMat = new THREE.ShadowMaterial({ opacity: 0.12 });
    const groundReceiver = new THREE.Mesh(groundReceiverGeo, groundReceiverMat);
    groundReceiver.rotation.x = -Math.PI / 2;
    groundReceiver.position.set(0, -1.94, 0);
    groundReceiver.receiveShadow = true;
    heroRig.add(groundReceiver);

    // Build Realistic Glossy White 3D Molar Tooth Group
    const toothPivot = new THREE.Group();
    const toothGroup = new THREE.Group();

    const enamelMaterial = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      emissive: new THREE.Color(0xfff6ea),
      emissiveIntensity: 0.035,
      roughness: 0.085,
      metalness: 0.0,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      ior: 1.6,
      reflectivity: 0.96,
      sheen: 0.25,
      sheenRoughness: 0.3,
      sheenColor: new THREE.Color(0xfff2dc),
      envMapIntensity: 1.32,
    });

    const rootMaterial = new THREE.MeshPhysicalMaterial({
      color: 0xf7efe3,
      roughness: 0.2,
      metalness: 0.0,
      clearcoat: 0.72,
      clearcoatRoughness: 0.12,
      ior: 1.52,
      envMapIntensity: 1.08,
    });

    const crownGeo = buildMolarCrownGeometry();
    const crownMesh = new THREE.Mesh(crownGeo, enamelMaterial);
    crownMesh.castShadow = true;
    crownMesh.receiveShadow = true;
    toothGroup.add(crownMesh);

    const trunkGeo = new THREE.SphereGeometry(0.68, 36, 24);
    trunkGeo.scale(1.06, 0.52, 0.86);
    const trunkMesh = new THREE.Mesh(trunkGeo, rootMaterial);
    trunkMesh.position.set(0, -0.51, 0);
    trunkMesh.castShadow = true;
    trunkMesh.receiveShadow = true;
    toothGroup.add(trunkMesh);

    const leftRootCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.37, -0.44, 0.02),
      new THREE.Vector3(-0.56, -0.95, 0.03),
      new THREE.Vector3(-0.54, -1.52, -0.1),
      new THREE.Vector3(-0.34, -1.96, -0.25),
    ]);
    const leftRootGeo = buildCurvedRootGeometry(leftRootCurve, 0.39, 0.075);
    const leftRootMesh = new THREE.Mesh(leftRootGeo, rootMaterial);
    leftRootMesh.castShadow = true;
    leftRootMesh.receiveShadow = true;
    toothGroup.add(leftRootMesh);

    const rightRootCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.37, -0.44, 0.0),
      new THREE.Vector3(0.55, -0.94, -0.02),
      new THREE.Vector3(0.51, -1.49, -0.14),
      new THREE.Vector3(0.28, -1.92, -0.29),
    ]);
    const rightRootGeo = buildCurvedRootGeometry(rightRootCurve, 0.38, 0.075);
    const rightRootMesh = new THREE.Mesh(rightRootGeo, rootMaterial);
    rightRootMesh.castShadow = true;
    rightRootMesh.receiveShadow = true;
    toothGroup.add(rightRootMesh);

    toothGroup.position.set(0, 0.56, 0);
    toothPivot.add(toothGroup);
    toothPivot.rotation.set(0.2, -0.4, -0.06);
    heroRig.add(toothPivot);

    // Golden Orbital Ring Assembly rotating around the tooth
    const orbitalHolder = new THREE.Group();
    orbitalHolder.rotation.set(0.38, 0.0, -0.34);

    const orbitalSpinGroup = new THREE.Group();

    const goldRingMat = new THREE.MeshPhysicalMaterial({
      color: 0xd6a66a,
      roughness: 0.16,
      metalness: 0.92,
      clearcoat: 0.88,
      clearcoatRoughness: 0.1,
      envMapIntensity: 1.55,
    });

    const warmBronzeAccentMat = new THREE.MeshPhysicalMaterial({
      color: 0xa96f36,
      roughness: 0.24,
      metalness: 0.88,
      clearcoat: 0.6,
      envMapIntensity: 1.35,
    });

    const mainRingGeo = new THREE.TorusGeometry(2.12, 0.036, 32, 144);
    const mainRingMesh = new THREE.Mesh(mainRingGeo, goldRingMat);
    mainRingMesh.rotation.x = Math.PI / 2;
    mainRingMesh.castShadow = true;
    orbitalSpinGroup.add(mainRingMesh);

    // Delicate inner accent ring slightly angled for sculptural jewelry depth
    const innerRingGeo = new THREE.TorusGeometry(1.96, 0.012, 20, 144);
    const innerRingMesh = new THREE.Mesh(innerRingGeo, warmBronzeAccentMat);
    innerRingMesh.rotation.x = Math.PI / 2 + 0.08;
    innerRingMesh.rotation.y = 0.12;
    orbitalSpinGroup.add(innerRingMesh);

    // Three polished golden beads orbiting along the main ring
    const beadGeo = new THREE.SphereGeometry(0.068, 24, 24);
    const beadAngles = [0, (Math.PI * 2) / 3, (Math.PI * 4) / 3];
    beadAngles.forEach((angle, idx) => {
      const bead = new THREE.Mesh(beadGeo, idx === 0 ? goldRingMat : warmBronzeAccentMat);
      bead.position.set(Math.cos(angle) * 2.12, 0, Math.sin(angle) * 2.12);
      bead.castShadow = true;
      orbitalSpinGroup.add(bead);
    });

    orbitalHolder.add(orbitalSpinGroup);
    heroRig.add(orbitalHolder);

    // Small Elegant Golden & Cream Sparkle Effects
    const sparkleCount = 34;
    const sparklePositions = new Float32Array(sparkleCount * 3);
    const sparkleBaseY = new Float32Array(sparkleCount);
    const sparklePhases = new Float32Array(sparkleCount);
    const sparkleColors = new Float32Array(sparkleCount * 3);

    const goldTone = new THREE.Color(0xd6a66a);
    const sandTone = new THREE.Color(0xa96f36);
    const warmWhite = new THREE.Color(0xfff4df);

    for (let i = 0; i < sparkleCount; i++) {
      const radius = 1.65 + Math.random() * 1.9;
      const angle = (i / sparkleCount) * Math.PI * 2 + Math.random() * 0.4;
      const x = Math.cos(angle) * radius;
      const y = (Math.random() - 0.48) * 3.6;
      const z = Math.sin(angle) * radius * 0.72;

      sparklePositions[i * 3] = x;
      sparklePositions[i * 3 + 1] = y;
      sparklePositions[i * 3 + 2] = z;
      sparkleBaseY[i] = y;
      sparklePhases[i] = Math.random() * Math.PI * 2;

      const c = i % 3 === 0 ? goldTone : i % 3 === 1 ? warmWhite : sandTone;
      sparkleColors[i * 3] = c.r;
      sparkleColors[i * 3 + 1] = c.g;
      sparkleColors[i * 3 + 2] = c.b;
    }

    const sparkleGeo = new THREE.BufferGeometry();
    sparkleGeo.setAttribute('position', new THREE.BufferAttribute(sparklePositions, 3));
    sparkleGeo.setAttribute('color', new THREE.BufferAttribute(sparkleColors, 3));

    const sparkleTex = createSparkleTexture();
    const sparkleMat = new THREE.PointsMaterial({
      size: 0.24,
      map: sparkleTex,
      transparent: true,
      opacity: 0.88,
      depthWrite: false,
      vertexColors: true,
    });

    const sparkles = new THREE.Points(sparkleGeo, sparkleMat);
    heroRig.add(sparkles);

    // Responsive framing: large & clearly visible on the right side on desktop/tablet, centered-upper on mobile
    const updateFraming = (w: number, h: number) => {
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));

      if (w >= 1200) {
        heroRig.position.set(1.68, 0.02, 0);
        heroRig.scale.setScalar(1.08);
      } else if (w >= 1024) {
        heroRig.position.set(1.42, 0.02, -0.15);
        heroRig.scale.setScalar(0.96);
      } else if (w >= 640) {
        heroRig.position.set(1.05, 0.1, -0.45);
        heroRig.scale.setScalar(0.84);
      } else {
        heroRig.position.set(0, 0.92, -1.0);
        heroRig.scale.setScalar(0.72);
      }
    };

    updateFraming(width, height);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Subtle cursor interaction
    let pointerX = 0;
    let pointerY = 0;
    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      pointerX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerY = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const onResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      updateFraming(w, h);
    };
    window.addEventListener('resize', onResize);

    const onContextLost = (e: Event) => {
      e.preventDefault();
    };
    const onContextRestored = () => {
      renderer.render(scene, camera);
    };
    canvas.addEventListener('webglcontextlost', onContextLost);
    canvas.addEventListener('webglcontextrestored', onContextRestored);

    let disposed = false;
    let frameId = 0;
    const clock = new THREE.Clock();
    let spinAngle = -0.4;
    let currentTiltX = 0.2;
    let currentTiltZ = -0.06;
    let currentMouseYaw = 0;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (gl && typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) return;
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } else {
        frameId = window.setTimeout(cb, 80);
      }
    }

    function tick() {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.1);
      const elapsed = clock.getElapsedTime();

      if (!prefersReducedMotion) {
        // Gentle floating tooth animation & smooth Y spin
        spinAngle += delta * 0.36;
        const floatY = Math.sin(elapsed * 1.2) * 0.12;
        toothGroup.position.y = 0.56 + floatY;

        // Grounding shadow subtly responds to floating elevation
        const shadowScale = 1 - floatY * 0.55;
        contactShadow.scale.set(shadowScale, shadowScale, 1);
        contactShadowMat.opacity = 0.72 - floatY * 0.6;

        // Smooth pointer-responsive tilt
        const targetTiltX = 0.2 - pointerY * 0.2;
        const targetTiltZ = -0.06 - pointerX * 0.12;
        const targetMouseYaw = pointerX * 0.3;

        currentTiltX = THREE.MathUtils.damp(currentTiltX, targetTiltX, 4.5, delta);
        currentTiltZ = THREE.MathUtils.damp(currentTiltZ, targetTiltZ, 4.5, delta);
        currentMouseYaw = THREE.MathUtils.damp(currentMouseYaw, targetMouseYaw, 4.5, delta);

        toothPivot.rotation.set(currentTiltX, spinAngle + currentMouseYaw, currentTiltZ);

        // Smooth golden orbital ring rotation around the tooth
        orbitalSpinGroup.rotation.y = elapsed * 0.55;
        orbitalHolder.position.y = floatY * 0.35;
        orbitalHolder.rotation.x = 0.38 + pointerY * 0.08;
        orbitalHolder.rotation.z = -0.34 - pointerX * 0.08;

        // Gentle sparkle float & subtle breathing
        const posAttr = sparkleGeo.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i < sparkleCount; i++) {
          posAttr.setY(i, sparkleBaseY[i] + Math.sin(elapsed * 0.9 + sparklePhases[i]) * 0.16);
        }
        posAttr.needsUpdate = true;
        sparkles.rotation.y = -elapsed * 0.08;
        sparkleMat.opacity = 0.72 + Math.sin(elapsed * 2.1) * 0.18;
      }

      renderer.render(scene, camera);

      if (prefersReducedMotion) return;
      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);

      crownGeo.dispose();
      trunkGeo.dispose();
      leftRootGeo.dispose();
      rightRootGeo.dispose();
      mainRingGeo.dispose();
      innerRingGeo.dispose();
      beadGeo.dispose();
      glowPlane.geometry.dispose();
      contactShadow.geometry.dispose();
      groundReceiverGeo.dispose();
      sparkleGeo.dispose();

      glowTex.dispose();
      shadowTex.dispose();
      sparkleTex.dispose();

      enamelMaterial.dispose();
      rootMaterial.dispose();
      goldRingMat.dispose();
      warmBronzeAccentMat.dispose();
      glowMat.dispose();
      contactShadowMat.dispose();
      groundReceiverMat.dispose();
      sparkleMat.dispose();

      envTexture.dispose();
      renderer.dispose();
      if (canvas.parentElement === container) {
        container.removeChild(canvas);
      }
      sceneRefs.current = null;
    };
  }, []);

  if (webglFailed) {
    return (
      <div
        aria-hidden="true"
        className="absolute inset-0 flex items-center justify-end pr-12 pointer-events-none"
      >
        <div className="w-80 h-80 rounded-full bg-gradient-to-br from-[#D6A66A]/35 via-[#FFF8EF]/50 to-transparent blur-2xl" />
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="absolute inset-0 w-full h-full pointer-events-none"
    />
  );
}
