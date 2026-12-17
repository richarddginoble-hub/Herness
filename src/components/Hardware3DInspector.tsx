import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js';
import { ChevronDown, ChevronUp, RotateCcw } from 'lucide-react';

type FinishId = 'rust' | 'basalt' | 'titanium';
type CameraPresetId = 'iso' | 'front' | 'top' | 'detail';

interface HardwarePartSpec {
  id: string;
  name: string;
  material: string;
  tolerance: string;
  rating: string;
}

const PART_SPECS: Record<string, HardwarePartSpec> = {
  frame: {
    id: 'frame',
    name: '7075-T6 Buckle Housing',
    material: 'CNC Billet 7075-T6 Aluminum · Type III Hard Anodized',
    tolerance: '±0.02 mm',
    rating: '24 kN Frame Shear',
  },
  tongue: {
    id: 'tongue',
    name: 'Quick-Lock Insert Tongue',
    material: 'Forged 7075-T6 Aluminum · Anti-Jam Chamfer',
    tolerance: '±0.03 mm',
    rating: '24 kN Tensile Lock',
  },
  pawlLeft: {
    id: 'pawlLeft',
    name: 'Bilateral Lock Pawl (Left)',
    material: '17-4PH Precipitation-Hardened Stainless',
    tolerance: '±0.015 mm',
    rating: 'Dual-Action Anti-Release',
  },
  pawlRight: {
    id: 'pawlRight',
    name: 'Bilateral Lock Pawl (Right)',
    material: '17-4PH Precipitation-Hardened Stainless',
    tolerance: '±0.015 mm',
    rating: 'Dual-Action Anti-Release',
  },
  dring: {
    id: 'dring',
    name: 'Forged Ventral Tie-In Ring',
    material: 'Hot-Forged 7075-T6 Alloy · Seamless Closed Loop',
    tolerance: '±0.05 mm',
    rating: '28 kN Multi-Axis',
  },
  pin: {
    id: 'pin',
    name: 'Knurled Crossbar Pin',
    material: '316L Marine Stainless Steel · Salt-Fog 4,200 h',
    tolerance: '±0.01 mm',
    rating: '22 kN Shear Axle',
  },
  webbing: {
    id: 'webbing',
    name: 'HMPE Dyneema Webbing Core',
    material: '26 mm Hydrophobic Woven Polyamide + UHMWPE',
    tolerance: '1.8 mm Thickness',
    rating: '26 kN Linear',
  },
  bartack: {
    id: 'bartack',
    name: '42-Stitch Bar-Tack Matrix',
    material: 'High-Tenacity Dyneema Bonded Thread',
    tolerance: '42 Stitches / Zone',
    rating: '24 kN Seam Hold',
  },
};

const FINISH_PALETTE: Record<
  FinishId,
  { label: string; frameHex: number; accentHex: number; swatch: string }
> = {
  rust: { label: 'Anodized Rust', frameHex: 0xc44522, accentHex: 0x262a30, swatch: '#C44522' },
  basalt: { label: 'Hard-Coat Basalt', frameHex: 0x1e2228, accentHex: 0xc44522, swatch: '#1E2228' },
  titanium: { label: 'Raw Titanium', frameHex: 0x9aa2ac, accentHex: 0xc44522, swatch: '#9AA2AC' },
};

const CAMERA_PRESETS: Record<
  CameraPresetId,
  { label: string; pos: [number, number, number]; target: [number, number, number] }
> = {
  iso: { label: 'Isometric', pos: [4.2, 2.8, 5.2], target: [0, 0.35, 0] },
  front: { label: 'Elevation', pos: [0, 0.8, 6.2], target: [0, 0.35, 0] },
  top: { label: 'Top Slot', pos: [0.1, 5.8, 1.4], target: [0, 0.25, 0] },
  detail: { label: 'Pawl Detail', pos: [-2.8, 1.4, 3.1], target: [-0.35, 0.35, 0] },
};

// Reusable math helpers at module scope (zero per-frame GC)
const _mouseVec = new THREE.Vector2();
const _targetCamPos = new THREE.Vector3();
const _targetLook = new THREE.Vector3();

function createWebbingTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#23272D';
    ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 8) {
      for (let x = 0; x < 256; x += 8) {
        const even = ((x + y) / 8) % 2 === 0;
        ctx.fillStyle = even ? '#2D323A' : '#1B1E23';
        ctx.fillRect(x, y, 6, 6);
      }
    }
    ctx.fillStyle = '#D94E28';
    ctx.fillRect(0, 14, 256, 6);
    ctx.fillRect(0, 236, 256, 6);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 1);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 10, 128, 128, 120);
    grad.addColorStop(0, 'rgba(0,0,0,0.52)');
    grad.addColorStop(0.55, 'rgba(0,0,0,0.18)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function Hardware3DInspector() {
  const mountRef = useRef<HTMLDivElement | null>(null);

  const [explodeRatio, setExplodeRatio] = useState(0);
  const [finishId, setFinishId] = useState<FinishId>('rust');
  const [activePreset, setActivePreset] = useState<CameraPresetId>('iso');
  const [selectedPartId, setSelectedPartId] = useState<string>('frame');
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [webglLost, setWebglLost] = useState(false);

  const explodeTargetRef = useRef(0);
  const finishRef = useRef<FinishId>('rust');
  const cameraGoalRef = useRef<{
    active: boolean;
    pos: THREE.Vector3;
    target: THREE.Vector3;
  }>({
    active: false,
    pos: new THREE.Vector3(...CAMERA_PRESETS.iso.pos),
    target: new THREE.Vector3(...CAMERA_PRESETS.iso.target),
  });

  const sceneRefs = useRef<{
    requestRender?: () => void;
    applyFinish?: (f: FinishId) => void;
  }>({});

  useEffect(() => {
    explodeTargetRef.current = explodeRatio;
    sceneRefs.current.requestRender?.();
  }, [explodeRatio]);

  useEffect(() => {
    finishRef.current = finishId;
    sceneRefs.current.applyFinish?.(finishId);
    sceneRefs.current.requestRender?.();
  }, [finishId]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      const probe = document.createElement('canvas').getContext('webgl2');
      if (!probe) return true;
      const ext = probe.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
      const gpu = String(probe.getParameter(param));
      probe.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    const width = container.clientWidth || 960;
    const height = container.clientHeight || 540;

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglLost(true);
    };
    const onContextRestored = () => {
      setWebglLost(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0c0e11);
    scene.fog = new THREE.FogExp2(0x0c0e11, 0.045);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envRT = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 80);
    camera.position.set(...CAMERA_PRESETS.iso.pos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...CAMERA_PRESETS.iso.target);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.minDistance = 2.6;
    controls.maxDistance = 10;
    controls.maxPolarAngle = Math.PI * 0.62;
    controls.update();

    // 3-Point Studio Lighting + Area Softboxes
    const hemiLight = new THREE.HemisphereLight(0xd9e4f5, 0x1a1c20, 0.7);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1e0, 2.2);
    keyLight.position.set(5, 7, 5);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 20;
    keyLight.shadow.camera.left = -4;
    keyLight.shadow.camera.right = 4;
    keyLight.shadow.camera.top = 4;
    keyLight.shadow.camera.bottom = -4;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x9bb8e8, 1.35);
    rimLight.position.set(-5, 4, -4);
    scene.add(rimLight);

    if (!isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      const softboxTop = new THREE.RectAreaLight(0xffffff, 3.2, 5, 2.5);
      softboxTop.position.set(0, 5.2, 1.5);
      softboxTop.lookAt(0, 0.3, 0);
      scene.add(softboxTop);
    }

    // Grounded Contact Shadow & Technical Plinth Ring
    const shadowTex = createContactShadowTexture();
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(6.8, 6.8),
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.7,
      })
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -0.42;
    scene.add(shadowPlane);

    const gridRing = new THREE.Mesh(
      new THREE.RingGeometry(2.35, 2.38, 96),
      new THREE.MeshBasicMaterial({
        color: 0xf4f3ee,
        transparent: true,
        opacity: 0.14,
        side: THREE.DoubleSide,
      })
    );
    gridRing.rotation.x = -Math.PI / 2;
    gridRing.position.y = -0.41;
    scene.add(gridRing);

    // PBR Materials
    const webbingTex = createWebbingTexture(renderer.capabilities.getMaxAnisotropy());
    const initialFinish = FINISH_PALETTE[finishRef.current];

    const frameMat = new THREE.MeshPhysicalMaterial({
      color: initialFinish.frameHex,
      metalness: 0.9,
      roughness: 0.22,
      anisotropy: 0.7,
      clearcoat: 0.15,
    });

    const accentMetalMat = new THREE.MeshPhysicalMaterial({
      color: initialFinish.accentHex,
      metalness: 0.92,
      roughness: 0.18,
      anisotropy: 0.65,
    });

    const steelMat = new THREE.MeshPhysicalMaterial({
      color: 0xd4d9df,
      metalness: 0.96,
      roughness: 0.14,
      anisotropy: 0.8,
    });

    const webbingMat = new THREE.MeshStandardMaterial({
      map: webbingTex,
      roughness: 0.86,
      metalness: 0.05,
    });

    const barTackMat = new THREE.MeshStandardMaterial({
      color: 0xd94e28,
      roughness: 0.72,
      metalness: 0.08,
    });

    // Composite 8+ Part Hardware Group (Pivot bottom-center)
    const assemblyGroup = new THREE.Group();
    assemblyGroup.position.set(0, 0.35, 0);
    scene.add(assemblyGroup);

    const disposables: Array<{ dispose: () => void }> = [
      shadowTex,
      webbingTex,
      frameMat,
      accentMetalMat,
      steelMat,
      webbingMat,
      barTackMat,
      shadowPlane.geometry,
      shadowPlane.material as THREE.Material,
      gridRing.geometry,
      gridRing.material as THREE.Material,
    ];

    const registerPart = (
      obj: THREE.Object3D,
      partId: string,
      basePos: [number, number, number],
      explodeOffset: [number, number, number]
    ) => {
      obj.position.set(...basePos);
      obj.userData.partId = partId;
      obj.userData.basePos = new THREE.Vector3(...basePos);
      obj.userData.explodeOffset = new THREE.Vector3(...explodeOffset);
      obj.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          child.layers.enable(1);
          child.castShadow = !isSoftwareGl;
          child.receiveShadow = !isSoftwareGl;
          child.userData.partId = partId;
        }
      });
      assemblyGroup.add(obj);
      return obj;
    };

    // 1. CNC 7075-T6 Buckle Housing (Extruded Chamfered C-Frame with Cutout)
    const housingShape = new THREE.Shape();
    housingShape.moveTo(-1.15, -0.78);
    housingShape.lineTo(1.15, -0.78);
    housingShape.absarc(1.15, 0, 0.78, -Math.PI / 2, Math.PI / 2, false);
    housingShape.lineTo(-1.15, 0.78);
    housingShape.absarc(-1.15, 0, 0.78, Math.PI / 2, (Math.PI * 3) / 2, false);

    const slotHole = new THREE.Path();
    slotHole.moveTo(-0.75, -0.44);
    slotHole.lineTo(0.75, -0.44);
    slotHole.lineTo(0.75, 0.44);
    slotHole.lineTo(-0.75, 0.44);
    slotHole.closePath();
    housingShape.holes.push(slotHole);

    const housingGeo = new THREE.ExtrudeGeometry(housingShape, {
      depth: 0.24,
      bevelEnabled: true,
      bevelThickness: 0.05,
      bevelSize: 0.04,
      bevelSegments: 4,
      curveSegments: 24,
    });
    housingGeo.center();
    disposables.push(housingGeo);
    const housingMesh = new THREE.Mesh(housingGeo, frameMat);
    registerPart(housingMesh, 'frame', [0.22, 0, 0], [0, 0.65, 0]);

    // 2. Quick-Lock Insert Tongue (Interlocking Male Frame)
    const tongueShape = new THREE.Shape();
    tongueShape.moveTo(-0.7, -0.52);
    tongueShape.lineTo(0.6, -0.52);
    tongueShape.lineTo(0.85, -0.32);
    tongueShape.lineTo(0.85, 0.32);
    tongueShape.lineTo(0.6, 0.52);
    tongueShape.lineTo(-0.7, 0.52);
    tongueShape.closePath();

    const tongueHole = new THREE.Path();
    tongueHole.moveTo(-0.45, -0.28);
    tongueHole.lineTo(-0.1, -0.28);
    tongueHole.lineTo(-0.1, 0.28);
    tongueHole.lineTo(-0.45, 0.28);
    tongueHole.closePath();
    tongueShape.holes.push(tongueHole);

    const tongueGeo = new THREE.ExtrudeGeometry(tongueShape, {
      depth: 0.16,
      bevelEnabled: true,
      bevelThickness: 0.03,
      bevelSize: 0.03,
      bevelSegments: 3,
    });
    tongueGeo.center();
    disposables.push(tongueGeo);
    const tongueMesh = new THREE.Mesh(tongueGeo, accentMetalMat);
    registerPart(tongueMesh, 'tongue', [-0.75, 0, 0], [-1.35, 0, 0]);

    // 3 & 4. Bilateral Stainless Lock Pawls (Top & Bottom Ear Tabs)
    const pawlGeo = new THREE.BoxGeometry(0.42, 0.24, 0.34);
    disposables.push(pawlGeo);
    const pawlTop = new THREE.Mesh(pawlGeo, steelMat);
    registerPart(pawlTop, 'pawlLeft', [-0.15, 0.88, 0], [0, 1.35, 0.25]);
    const pawlBot = new THREE.Mesh(pawlGeo, steelMat);
    registerPart(pawlBot, 'pawlRight', [-0.15, -0.88, 0], [0, -1.35, 0.25]);

    // 5. Crossbar Shear Pin
    const pinGeo = new THREE.CylinderGeometry(0.11, 0.11, 1.65, 24);
    disposables.push(pinGeo);
    const pinMesh = new THREE.Mesh(pinGeo, steelMat);
    registerPart(pinMesh, 'pin', [0.78, 0, 0], [0, 0, 1.05]);

    // 6. Forged Ventral Belay D-Ring
    const dringGeo = new THREE.TorusGeometry(0.58, 0.11, 20, 48);
    disposables.push(dringGeo);
    const dringMesh = new THREE.Mesh(dringGeo, accentMetalMat);
    dringMesh.rotation.x = Math.PI / 2;
    registerPart(dringMesh, 'dring', [0.15, -0.05, 1.05], [0, -0.4, 1.75]);

    // 7. HMPE Dyneema Webbing Strap Loop (Extruded Curved Path)
    const strapCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-2.6, 0, -0.14),
      new THREE.Vector3(-1.35, 0, -0.14),
      new THREE.Vector3(-0.3, 0, 0.02),
      new THREE.Vector3(0.85, 0, 0.18),
      new THREE.Vector3(2.3, 0, 0.08),
    ]);
    const strapGeo = new THREE.TubeGeometry(strapCurve, 48, 0.18, 8, false);
    strapGeo.scale(1, 2.2, 0.28);
    disposables.push(strapGeo);
    const strapMesh = new THREE.Mesh(strapGeo, webbingMat);
    registerPart(strapMesh, 'webbing', [0, 0, -0.22], [0, 0, -1.15]);

    // 8. 42-Stitch Bar-Tack Pattern (InstancedMesh)
    const stitchGeo = new THREE.BoxGeometry(0.035, 0.54, 0.13);
    disposables.push(stitchGeo);
    const stitchCount = 12;
    const stitchInstanced = new THREE.InstancedMesh(stitchGeo, barTackMat, stitchCount);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < stitchCount; i++) {
      const side = i < 6 ? -1.75 : 1.45;
      const idx = i % 6;
      dummy.position.set(side + idx * 0.07, 0, -0.21);
      dummy.updateMatrix();
      stitchInstanced.setMatrixAt(i, dummy.matrix);
    }
    stitchInstanced.instanceMatrix.needsUpdate = true;
    stitchInstanced.computeBoundingSphere();
    registerPart(stitchInstanced, 'bartack', [0, 0, 0], [0, 0, -1.35]);

    // Raycasting on Click
    const raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);

    let pointerDownPos = { x: 0, y: 0 };
    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };
    const onPointerUp = (e: PointerEvent) => {
      const dx = e.clientX - pointerDownPos.x;
      const dy = e.clientY - pointerDownPos.y;
      if (Math.hypot(dx, dy) > 6) return; // Ignore drag orbits

      const rect = renderer.domElement.getBoundingClientRect();
      _mouseVec.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      _mouseVec.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(_mouseVec, camera);
      const hits = raycaster.intersectObjects(assemblyGroup.children, true);
      if (hits.length > 0) {
        const hitPart = hits[0].object.userData.partId as string | undefined;
        if (hitPart && PART_SPECS[hitPart]) {
          setSelectedPartId(hitPart);
        }
      }
    };
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    // Finish Switcher Handler
    sceneRefs.current.applyFinish = (f: FinishId) => {
      const pal = FINISH_PALETTE[f];
      frameMat.color.setHex(pal.frameHex);
      accentMetalMat.color.setHex(pal.accentHex);
    };

    // On-Demand Coalesced Render Loop with Software-WebGL Pacing
    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let currentExplode = 0;
    let lastTime = performance.now();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function requestRender() {
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame((now) => {
        renderDirty = false;
        const delta = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
        lastTime = now;

        let needsAnotherFrame = false;

        // Smooth exponential damping for Exploded View
        const targetExplode = explodeTargetRef.current;
        if (Math.abs(currentExplode - targetExplode) > 0.002) {
          currentExplode = THREE.MathUtils.damp(currentExplode, targetExplode, 8, delta);
          needsAnotherFrame = true;
        } else {
          currentExplode = targetExplode;
        }

        assemblyGroup.children.forEach((child) => {
          const base = child.userData.basePos as THREE.Vector3 | undefined;
          const offset = child.userData.explodeOffset as THREE.Vector3 | undefined;
          if (base && offset) {
            child.position.copy(base).addScaledVector(offset, currentExplode);
          }
        });

        // Smooth Camera Preset Transition
        if (cameraGoalRef.current.active) {
          camera.position.lerp(cameraGoalRef.current.pos, 1 - Math.exp(-7 * delta));
          controls.target.lerp(cameraGoalRef.current.target, 1 - Math.exp(-7 * delta));
          if (
            camera.position.distanceTo(cameraGoalRef.current.pos) < 0.02 &&
            controls.target.distanceTo(cameraGoalRef.current.target) < 0.02
          ) {
            camera.position.copy(cameraGoalRef.current.pos);
            controls.target.copy(cameraGoalRef.current.target);
            cameraGoalRef.current.active = false;
          } else {
            needsAnotherFrame = true;
          }
        }

        const controlsSettled = !controls.update();
        if (!controlsSettled && controls.enableDamping) {
          needsAnotherFrame = true;
        }

        renderer.render(scene, camera);

        const done = () => {
          renderBusy = false;
          if (renderDirty || needsAnotherFrame) {
            requestRender();
          }
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    }

    sceneRefs.current.requestRender = requestRender;

    const onControlsStart = () => {
      cameraGoalRef.current.active = false;
    };
    const onControlsChange = () => {
      requestRender();
    };
    controls.addEventListener('start', onControlsStart);
    controls.addEventListener('change', onControlsChange);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 960;
      const h = container.clientHeight || 540;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    };
    window.addEventListener('resize', onResize);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }
    requestRender();

    return () => {
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', onResize);
      controls.removeEventListener('start', onControlsStart);
      controls.removeEventListener('change', onControlsChange);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      controls.dispose();
      envRT.dispose();
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const handleSelectPreset = (presetId: CameraPresetId) => {
    setActivePreset(presetId);
    const preset = CAMERA_PRESETS[presetId];
    _targetCamPos.set(...preset.pos);
    _targetLook.set(...preset.target);
    cameraGoalRef.current.pos.copy(_targetCamPos);
    cameraGoalRef.current.target.copy(_targetLook);
    cameraGoalRef.current.active = true;
    sceneRefs.current.requestRender?.();
  };

  const handleResetView = () => {
    setExplodeRatio(0);
    setFinishId('rust');
    setSelectedPartId('frame');
    handleSelectPreset('iso');
  };

  const activeSpec = PART_SPECS[selectedPartId] ?? PART_SPECS.frame;

  return (
    <section
      id="hardware"
      className="py-20 bg-[#0C0E11] text-[#F4F3EE] border-t border-white/10"
    >
      <div className="max-w-[1240px] mx-auto px-6 lg:px-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <div>
            <p className="text-xs font-medium tracking-wide text-[#E2522B] mb-2">
              Interactive 3D CNC Assembly
            </p>
            <h2 className="text-3xl md:text-4xl font-semibold tracking-tight text-[#F4F3EE] text-balance">
              7075-T6 Speed-Lock &amp; Forged Ventral Ring
            </h2>
          </div>
          <p className="text-sm text-[#F4F3EE]/65 max-w-md leading-relaxed">
            Drag to orbit, scroll to zoom, or click any component in the 3D assembly to inspect
            CNC machining tolerances, anodized coatings, and EN 12277 load limits.
          </p>
        </div>

        {/* Full-Width Unobstructed 3D Viewport */}
        <div className="relative w-full h-[520px] md:h-[600px] bg-[#0C0E11] border border-white/12 overflow-hidden">
          {webglLost ? (
            <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center space-y-3">
              <p className="text-sm font-medium text-[#F4F3EE]">
                3D WebGL context paused by browser hardware scheduler.
              </p>
              <button
                type="button"
                onClick={() => setWebglLost(false)}
                className="px-4 py-2 bg-[#E2522B] text-white text-xs font-medium"
              >
                Restore Viewport
              </button>
            </div>
          ) : (
            <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
          )}

          {/* Top-Left Minimal Spec Title */}
          <div className="pointer-events-none absolute top-4 left-5 z-10 space-y-0.5">
            <div className="text-xs font-mono text-[#E2522B]">{activeSpec.name}</div>
            <div className="text-[11px] font-mono text-[#F4F3EE]/70">
              {activeSpec.material} · {activeSpec.tolerance} · {activeSpec.rating}
            </div>
          </div>

          {/* Collapsible Bottom Control Dock (Zero Viewport Occlusion) */}
          <div
            className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 w-[94%] max-w-[920px] flex flex-col items-center"
          >
            <button
              type="button"
              onClick={() => setDockCollapsed((prev) => !prev)}
              className="px-3.5 py-1 bg-[#15181C] border border-b-0 border-white/15 text-[11px] font-medium text-[#F4F3EE]/75 hover:text-[#F4F3EE] flex items-center gap-1.5"
            >
              {dockCollapsed ? (
                <>
                  <ChevronUp className="w-3.5 h-3.5" />
                  <span>Show Controls</span>
                </>
              ) : (
                <>
                  <ChevronDown className="w-3.5 h-3.5" />
                  <span>Hide Controls</span>
                </>
              )}
            </button>

            {!dockCollapsed && (
              <div className="w-full bg-[#15181C] border border-white/15 px-4 py-3 flex flex-wrap items-center justify-between gap-4">
                {/* Exploded View Slider */}
                <div className="flex items-center gap-3 min-w-[190px] flex-1">
                  <label
                    htmlFor="explode-range"
                    className="text-xs font-medium text-[#F4F3EE]/75 whitespace-nowrap"
                  >
                    Explode
                  </label>
                  <input
                    id="explode-range"
                    type="range"
                    min={0}
                    max={1}
                    step={0.01}
                    value={explodeRatio}
                    onChange={(e) => setExplodeRatio(Number(e.target.value))}
                    className="w-full accent-[#E2522B] cursor-pointer"
                  />
                  <span className="text-xs font-mono tabular-nums text-[#F4F3EE]/80 w-9 text-right">
                    {Math.round(explodeRatio * 100)}%
                  </span>
                </div>

                {/* Anodized Finishes */}
                <div className="flex items-center gap-1.5">
                  {(Object.keys(FINISH_PALETTE) as FinishId[]).map((fId) => {
                    const item = FINISH_PALETTE[fId];
                    const active = fId === finishId;
                    return (
                      <button
                        key={fId}
                        type="button"
                        onClick={() => setFinishId(fId)}
                        className={`px-2.5 py-1.5 text-xs font-medium border flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                          active
                            ? 'border-[#E2522B] bg-[#22262C] text-[#F4F3EE]'
                            : 'border-white/12 bg-[#101215] text-[#F4F3EE]/70 hover:border-white/30'
                        }`}
                      >
                        <span
                          className="w-2.5 h-2.5 border border-white/25 shrink-0"
                          style={{ backgroundColor: item.swatch }}
                        />
                        <span>{item.label.split(' ')[1]}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Camera Presets + Reset */}
                <div className="flex items-center gap-1.5">
                  {(Object.keys(CAMERA_PRESETS) as CameraPresetId[]).map((pId) => {
                    const active = pId === activePreset;
                    return (
                      <button
                        key={pId}
                        type="button"
                        onClick={() => handleSelectPreset(pId)}
                        className={`px-2.5 py-1.5 text-xs font-medium border transition-colors whitespace-nowrap ${
                          active
                            ? 'border-[#F4F3EE] bg-[#F4F3EE] text-[#141517]'
                            : 'border-white/12 bg-[#101215] text-[#F4F3EE]/70 hover:border-white/30'
                        }`}
                      >
                        {CAMERA_PRESETS[pId].label}
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    onClick={handleResetView}
                    aria-label="Reset 3D assembly view"
                    className="p-1.5 border border-white/12 bg-[#101215] text-[#F4F3EE]/70 hover:text-[#F4F3EE] hover:border-white/30"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
