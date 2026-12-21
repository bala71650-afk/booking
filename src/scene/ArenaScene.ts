import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import type { ArenaData } from '../data/arenaData';
import type {
  CameraMode,
  HoveredInfo,
  LightingMood,
  SeatData,
  ShowDate,
  TierId,
} from '../types/booking';
import { buildArenaShell, type ArenaShell } from './buildArena';
import { buildSeatSystem, type SeatSystem } from './buildSeats';
import { buildStageSystem, type StageSystem } from './buildStage';

export interface ArenaSceneCallbacks {
  onHoverChange: (info: HoveredInfo | null) => void;
  onSeatClick: (seat: SeatData, isOverviewJump: boolean) => void;
  onCameraModeChange: (mode: CameraMode) => void;
}

interface CameraTween {
  startPos: THREE.Vector3;
  endPos: THREE.Vector3;
  startTarget: THREE.Vector3;
  endTarget: THREE.Vector3;
  startFov: number;
  endFov: number;
  elapsed: number;
  duration: number;
  onDone?: () => void;
}

// Inside-only overview from high at the back of the Royal Balcony beneath the acoustic ceiling
export const OVERVIEW_CAMERA = {
  pos: new THREE.Vector3(0.0, 9.35, 16.0),
  target: new THREE.Vector3(0.0, 3.0, -5.2),
  fov: 62,
};

// Dramatic proscenium stage & curved screen view from the Gold center sweet spot
export const STAGE_HERO_CAMERA = {
  pos: new THREE.Vector3(0.0, 2.75, 1.8),
  target: new THREE.Vector3(0.0, 4.75, -12.2),
  fov: 54,
};

// Interior camera bounds so the user can never clip or orbit outside the theater walls/ceiling
const INSIDE_BOUNDS = {
  minX: -10.6,
  maxX: 10.6,
  minY: 1.35,
  maxY: 9.65,
  minZ: -8.8,
  maxZ: 16.35,
};

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export class ArenaScene {
  private container: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private controls: OrbitControls;
  private arenaShell: ArenaShell;
  private stageSystem: StageSystem;
  private seatSystem: SeatSystem;
  private arenaData: ArenaData;
  private callbacks: ArenaSceneCallbacks;

  private hemiLight: THREE.HemisphereLight;
  private keyDirLight: THREE.DirectionalLight;
  private warmFillLight: THREE.PointLight;

  private rafId: number | null = null;
  private clock = new THREE.Clock();
  private raycaster = new THREE.Raycaster();
  private pointer = new THREE.Vector2(-99, -99);
  private pointerClient = { x: 0, y: 0 };
  private pointerDownPos = { x: 0, y: 0 };
  private isPointerInside = false;

  private cameraMode: CameraMode = 'overview';
  private tween: CameraTween | null = null;

  // First-person look state when in 'seat' mode
  private fpYaw = 0;
  private fpPitch = 0;
  private fpBasePos = new THREE.Vector3();
  private isDraggingFp = false;
  private lastDragPos = { x: 0, y: 0 };

  // Selection & hover state
  private selectedIds = new Set<string>();
  private hoveredSeatIdx: number | null = null;
  private hoveredSectionId: string | null = null;
  private activeTierFilter: TierId | null = null;

  // Visual marker ring beneath focused seat
  private focusRing: THREE.Mesh;

  // Resize observer
  private resizeObserver: ResizeObserver;

  constructor(
    container: HTMLElement,
    arenaData: ArenaData,
    initialShow: ShowDate,
    initialMood: LightingMood,
    callbacks: ArenaSceneCallbacks
  ) {
    this.container = container;
    this.arenaData = arenaData;
    this.callbacks = callbacks;

    // Renderer
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(
      container.clientWidth || window.innerWidth,
      container.clientHeight || window.innerHeight
    );
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.24;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(this.renderer.domElement);

    // Scene — deep warm theater obsidian backdrop
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#09070a');
    this.scene.fog = new THREE.FogExp2('#09070a', 0.0115);

    // Camera
    const aspect =
      (container.clientWidth || window.innerWidth) /
      (container.clientHeight || window.innerHeight);
    this.camera = new THREE.PerspectiveCamera(OVERVIEW_CAMERA.fov, aspect, 0.15, 180);
    this.camera.position.copy(OVERVIEW_CAMERA.pos);

    // OrbitControls locked comfortably inside the 558-seat auditorium
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.065;
    this.controls.enablePan = false;
    this.controls.target.copy(OVERVIEW_CAMERA.target);
    this.controls.maxDistance = 23.5;
    this.controls.minDistance = 2.0;
    this.controls.minPolarAngle = 0.55;
    this.controls.maxPolarAngle = Math.PI * 0.56;
    this.controls.rotateSpeed = 0.55;
    this.controls.update();

    // Warm intimate auditorium house lighting
    this.hemiLight = new THREE.HemisphereLight('#ffe5c4', '#1d1216', 1.15 * initialMood.houseLight);
    this.scene.add(this.hemiLight);

    this.keyDirLight = new THREE.DirectionalLight('#fff1de', 1.35 * initialMood.houseLight);
    this.keyDirLight.position.set(12, 28, 16);
    this.scene.add(this.keyDirLight);

    const rimDir = new THREE.DirectionalLight('#d8a6c4', 0.55);
    rimDir.position.set(-14, 18, -16);
    this.scene.add(rimDir);

    this.warmFillLight = new THREE.PointLight('#ffbd75', 28 * initialMood.houseLight, 40, 1.4);
    this.warmFillLight.position.set(0, 11.5, 4.5);
    this.scene.add(this.warmFillLight);

    // Build modular theater world
    this.arenaShell = buildArenaShell();
    this.arenaShell.applyShow(initialShow, initialMood);
    this.arenaShell.applyMood(initialMood);
    this.scene.add(this.arenaShell.group);

    this.stageSystem = buildStageSystem(initialShow, initialMood);
    this.scene.add(this.stageSystem.group);

    this.seatSystem = buildSeatSystem(arenaData.seats);
    this.scene.add(this.seatSystem.group);

    // Subtle floating gold indicator ring for active seat preview
    const ringGeo = new THREE.RingGeometry(0.32, 0.44, 28);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xffc675,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.9,
    });
    this.focusRing = new THREE.Mesh(ringGeo, ringMat);
    this.focusRing.rotation.x = -Math.PI / 2;
    this.focusRing.visible = false;
    this.scene.add(this.focusRing);

    // Event bindings
    this.bindEvents();

    // ResizeObserver
    this.resizeObserver = new ResizeObserver(() => this.handleResize());
    this.resizeObserver.observe(container);

    // Kick off loop
    this.clock.start();
    this.animate();
  }

  private bindEvents() {
    const dom = this.renderer.domElement;
    dom.addEventListener('pointermove', this.onPointerMove);
    dom.addEventListener('pointerdown', this.onPointerDown);
    dom.addEventListener('pointerup', this.onPointerUp);
    dom.addEventListener('pointerleave', this.onPointerLeave);
    dom.addEventListener('wheel', this.onWheel, { passive: true });
  }

  private handleResize() {
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    if (w <= 0 || h <= 0) return;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  private onPointerMove = (e: PointerEvent) => {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    this.pointerClient.x = e.clientX;
    this.pointerClient.y = e.clientY;
    this.isPointerInside = true;

    // First-person look drag inside seat view
    if (this.cameraMode === 'seat' && this.isDraggingFp && !this.tween) {
      const dx = e.clientX - this.lastDragPos.x;
      const dy = e.clientY - this.lastDragPos.y;
      this.lastDragPos.x = e.clientX;
      this.lastDragPos.y = e.clientY;

      this.fpYaw -= dx * 0.0042;
      this.fpPitch = Math.max(-0.48, Math.min(0.62, this.fpPitch - dy * 0.0038));
      this.applyFpOrientation();
    }
  };

  private onPointerDown = (e: PointerEvent) => {
    this.pointerDownPos.x = e.clientX;
    this.pointerDownPos.y = e.clientY;
    if (this.cameraMode === 'seat') {
      this.isDraggingFp = true;
      this.lastDragPos.x = e.clientX;
      this.lastDragPos.y = e.clientY;
      this.renderer.domElement.style.cursor = 'grabbing';
    }
  };

  private onPointerUp = (e: PointerEvent) => {
    this.isDraggingFp = false;
    this.renderer.domElement.style.cursor = this.hoveredSeatIdx !== null ? 'pointer' : 'grab';

    const dist = Math.hypot(
      e.clientX - this.pointerDownPos.x,
      e.clientY - this.pointerDownPos.y
    );
    if (dist > 6) return;

    const hitIdx = this.pickSeat();
    if (hitIdx === null) return;
    const seat = this.arenaData.seats[hitIdx];
    if (!seat) return;

    const isOverviewJump = this.cameraMode === 'overview';
    this.callbacks.onSeatClick(seat, isOverviewJump);
  };

  private onPointerLeave = () => {
    this.isPointerInside = false;
    this.isDraggingFp = false;
    this.clearHover();
  };

  private onWheel = (e: WheelEvent) => {
    if (this.cameraMode === 'seat' && !this.tween) {
      this.camera.fov = Math.max(30, Math.min(72, this.camera.fov + e.deltaY * 0.025));
      this.camera.updateProjectionMatrix();
    }
  };

  private applyFpOrientation() {
    const dir = new THREE.Vector3(0, 0, -1);
    const euler = new THREE.Euler(this.fpPitch, this.fpYaw, 0, 'YXZ');
    dir.applyEuler(euler);
    this.camera.position.copy(this.fpBasePos);
    this.camera.lookAt(this.fpBasePos.clone().add(dir.multiplyScalar(16)));
  }

  private pickSeat(): number | null {
    if (!this.isPointerInside || this.isDraggingFp) return null;
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const intersects = this.raycaster.intersectObject(this.seatSystem.hitMesh, false);
    if (intersects.length === 0) return null;
    const idx = intersects[0].instanceId;
    return typeof idx === 'number' ? idx : null;
  }

  private clearHover() {
    if (this.hoveredSeatIdx !== null || this.hoveredSectionId !== null) {
      this.hoveredSeatIdx = null;
      this.hoveredSectionId = null;
      this.refreshSeatColors();
      this.callbacks.onHoverChange(null);
      if (!this.isDraggingFp) {
        this.renderer.domElement.style.cursor = 'grab';
      }
    }
  }

  private refreshSeatColors() {
    this.seatSystem.updateColors(
      this.arenaData.seats,
      this.selectedIds,
      this.cameraMode === 'overview' ? null : this.hoveredSeatIdx,
      this.cameraMode === 'overview' ? this.hoveredSectionId : null,
      this.activeTierFilter
    );
  }

  // =========================================================
  // PUBLIC API FOR REACT APP
  // =========================================================

  public updateSelectedSeats(ids: Set<string>, focusedSeat: SeatData | null) {
    this.selectedIds = new Set(ids);
    this.refreshSeatColors();

    if (focusedSeat) {
      this.focusRing.position.set(
        focusedSeat.position[0],
        focusedSeat.position[1] + 0.04,
        focusedSeat.position[2]
      );
      this.focusRing.visible = true;
    } else {
      this.focusRing.visible = false;
    }
  }

  public setTierFilter(tier: TierId | null) {
    this.activeTierFilter = tier;
    this.refreshSeatColors();
  }

  public applyMood(mood: LightingMood) {
    this.hemiLight.intensity = 1.15 * mood.houseLight;
    this.keyDirLight.intensity = 1.35 * mood.houseLight;
    this.warmFillLight.intensity = 28 * mood.houseLight;
    this.stageSystem.applyMood(mood);
    this.arenaShell.applyMood(mood);
    this.arenaShell.setRibbonAccent(mood.primary);
  }

  public applyShow(show: ShowDate, mood: LightingMood) {
    this.stageSystem.applyShow(show, mood);
    this.arenaShell.applyShow(show, mood);
  }

  public flyToOverview() {
    this.cameraMode = 'overview';
    this.controls.enabled = true;
    this.callbacks.onCameraModeChange('overview');
    this.startTween(OVERVIEW_CAMERA.pos, OVERVIEW_CAMERA.target, OVERVIEW_CAMERA.fov, 1.05);
    this.refreshSeatColors();
  }

  public flyToStageView() {
    this.cameraMode = 'stage';
    this.controls.enabled = true;
    this.callbacks.onCameraModeChange('stage');
    this.startTween(STAGE_HERO_CAMERA.pos, STAGE_HERO_CAMERA.target, STAGE_HERO_CAMERA.fov, 1.05);
    this.refreshSeatColors();
  }

  public flyToSection(sectionId: string) {
    const sec = this.arenaData.sectionMap.get(sectionId);
    if (!sec) return;
    this.cameraMode = 'section';
    this.controls.enabled = true;
    this.callbacks.onCameraModeChange('section');

    const endPos = new THREE.Vector3(...sec.cameraPos);
    const endTarget = new THREE.Vector3(...sec.cameraTarget);
    this.startTween(endPos, endTarget, 48, 1.0);
    this.refreshSeatColors();
  }

  public flyToSeatView(seat: SeatData) {
    this.cameraMode = 'seat';
    this.controls.enabled = false;
    this.callbacks.onCameraModeChange('seat');

    const eyePos = new THREE.Vector3(...seat.eyePosition);
    const lookTarget = new THREE.Vector3(...seat.lookTarget);

    const lookDir = lookTarget.clone().sub(eyePos).normalize();
    this.fpBasePos.copy(eyePos);
    this.fpYaw = Math.atan2(-lookDir.x, -lookDir.z);
    this.fpPitch = Math.asin(Math.max(-0.99, Math.min(0.99, lookDir.y)));

    this.startTween(eyePos, lookTarget, 58, 1.1, () => {
      this.applyFpOrientation();
    });
    this.refreshSeatColors();
  }

  public resetSeatViewAngle() {
    if (this.cameraMode === 'seat') {
      this.camera.fov = 58;
      this.camera.updateProjectionMatrix();
      this.applyFpOrientation();
    }
  }

  public getCameraMode(): CameraMode {
    return this.cameraMode;
  }

  private startTween(
    endPos: THREE.Vector3,
    endTarget: THREE.Vector3,
    endFov: number,
    duration: number,
    onDone?: () => void
  ) {
    const currentLook = new THREE.Vector3();
    if (this.cameraMode === 'seat' && !this.controls.enabled) {
      this.camera.getWorldDirection(currentLook);
      currentLook.multiplyScalar(16).add(this.camera.position);
    } else {
      currentLook.copy(this.controls.target);
    }

    this.tween = {
      startPos: this.camera.position.clone(),
      endPos: endPos.clone(),
      startTarget: this.controls.enabled ? this.controls.target.clone() : currentLook,
      endTarget: endTarget.clone(),
      startFov: this.camera.fov,
      endFov,
      elapsed: 0,
      duration,
      onDone,
    };
  }

  private animate = () => {
    this.rafId = requestAnimationFrame(this.animate);
    const dt = Math.min(this.clock.getDelta(), 0.05);
    const elapsed = this.clock.getElapsedTime();

    this.arenaShell.updateRibbons(dt);
    this.stageSystem.update(elapsed);

    if (this.focusRing.visible) {
      const pulse = 1 + Math.sin(elapsed * 4.5) * 0.14;
      this.focusRing.scale.set(pulse, pulse, 1);
    }

    if (this.tween) {
      this.tween.elapsed += dt;
      const t = Math.min(1, this.tween.elapsed / this.tween.duration);
      const e = easeInOutCubic(t);

      this.camera.position.lerpVectors(this.tween.startPos, this.tween.endPos, e);
      const targetNow = new THREE.Vector3().lerpVectors(
        this.tween.startTarget,
        this.tween.endTarget,
        e
      );

      this.camera.fov = THREE.MathUtils.lerp(this.tween.startFov, this.tween.endFov, e);
      this.camera.updateProjectionMatrix();

      if (this.controls.enabled) {
        this.controls.target.copy(targetNow);
      } else {
        this.camera.lookAt(targetNow);
      }

      if (t >= 1) {
        const done = this.tween.onDone;
        this.tween = null;
        done?.();
      }
    }

    if (this.controls.enabled) {
      this.controls.update();
      // Keep camera & target strictly inside the enclosed auditorium (never outside or under risers!)
      const zNow = this.camera.position.z;
      const floorUnderCam =
        zNow > 10.65
          ? 6.9 + Math.max(0, zNow - 11.45) * 0.36
          : zNow > 6.0
            ? 3.85
            : zNow > -1.8
              ? 1.9
              : 1.35;
      this.camera.position.x = THREE.MathUtils.clamp(
        this.camera.position.x,
        INSIDE_BOUNDS.minX,
        INSIDE_BOUNDS.maxX
      );
      this.camera.position.y = THREE.MathUtils.clamp(
        this.camera.position.y,
        Math.max(INSIDE_BOUNDS.minY, floorUnderCam),
        INSIDE_BOUNDS.maxY
      );
      this.camera.position.z = THREE.MathUtils.clamp(
        this.camera.position.z,
        INSIDE_BOUNDS.minZ,
        INSIDE_BOUNDS.maxZ
      );
      this.controls.target.x = THREE.MathUtils.clamp(this.controls.target.x, -9.8, 9.8);
      this.controls.target.y = THREE.MathUtils.clamp(this.controls.target.y, 0.8, 8.6);
      this.controls.target.z = THREE.MathUtils.clamp(this.controls.target.z, -12.5, 14.8);
    }

    if (this.isPointerInside && !this.isDraggingFp) {
      const hitIdx = this.pickSeat();
      if (hitIdx !== this.hoveredSeatIdx) {
        if (hitIdx !== null) {
          const seat = this.arenaData.seats[hitIdx];
          this.hoveredSeatIdx = hitIdx;
          this.hoveredSectionId = seat.sectionId;
          this.renderer.domElement.style.cursor = 'pointer';
          this.refreshSeatColors();
          this.callbacks.onHoverChange({
            seat,
            screenX: this.pointerClient.x,
            screenY: this.pointerClient.y,
          });
        } else {
          this.clearHover();
        }
      } else if (hitIdx !== null) {
        this.callbacks.onHoverChange({
          seat: this.arenaData.seats[hitIdx],
          screenX: this.pointerClient.x,
          screenY: this.pointerClient.y,
        });
      }
    }

    this.renderer.render(this.scene, this.camera);
  };

  public dispose() {
    if (this.rafId !== null) cancelAnimationFrame(this.rafId);
    this.resizeObserver.disconnect();
    const dom = this.renderer.domElement;
    dom.removeEventListener('pointermove', this.onPointerMove);
    dom.removeEventListener('pointerdown', this.onPointerDown);
    dom.removeEventListener('pointerup', this.onPointerUp);
    dom.removeEventListener('pointerleave', this.onPointerLeave);
    dom.removeEventListener('wheel', this.onWheel);
    this.controls.dispose();
    this.renderer.dispose();
    if (dom.parentNode) dom.parentNode.removeChild(dom);
  }
}
