import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import {
  CATALYST_PALETTE,
  ORBIT_NODES,
  SCENE_MODES,
} from "@/animations/threeSceneConfig";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export default function CatalystScene3D({
  colorMode = "dark",
  introPhase = "settled",
  activeNodeId,
  onNodeSelect,
  onReady,
}) {
  const mountRef = useRef(null);
  const onReadyRef = useRef(onReady);
  onReadyRef.current = onReady;
  const reducedMotion = useReducedMotion();

  const [mode, setMode] = useState("pipeline");
  const [autoSpin, setAutoSpin] = useState(true);
  const [hoveredNode, setHoveredNode] = useState(null);
  const [pulseCount, setPulseCount] = useState(0);
  const [webglError, setWebglError] = useState(false);

  // Live refs so the animation loop reads latest UI state without recreating WebGL context.
  const stateRef = useRef({
    mode,
    autoSpin,
    reducedMotion,
    colorMode,
    introPhase,
    formation: introPhase === "settled" || reducedMotion ? 1 : 0,
    theme: CATALYST_PALETTE,
    pulseEnergy: 0,
    resetRequested: false,
    activeNodeId,
  });

  useEffect(() => {
    stateRef.current.mode = mode;
    stateRef.current.autoSpin = autoSpin;
    stateRef.current.reducedMotion = reducedMotion;
    stateRef.current.colorMode = colorMode;
    stateRef.current.introPhase = introPhase;
    if (reducedMotion || introPhase === "settled") {
      stateRef.current.formation = 1;
    } else if (introPhase === "title" || introPhase === "title-exit") {
      stateRef.current.formation = 0;
    }
    stateRef.current.theme = CATALYST_PALETTE;
    if (stateRef.current.activeNodeId !== activeNodeId) {
      stateRef.current.pulseEnergy = Math.max(stateRef.current.pulseEnergy, 0.75);
    }
    stateRef.current.activeNodeId = activeNodeId;
  }, [mode, autoSpin, reducedMotion, colorMode, introPhase, activeNodeId]);

  const triggerPulse = () => {
    stateRef.current.pulseEnergy = 1;
    setPulseCount((c) => c + 1);
  };

  const resetCamera = () => {
    stateRef.current.resetRequested = true;
    triggerPulse();
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer;
    let scene;
    let camera;
    let controls;
    let frameId;
    let resizeObserver;

    const disposables = [];
    const track = (item) => {
      disposables.push(item);
      return item;
    };

    try {
      const width = container.clientWidth || 520;
      const height = container.clientHeight || 440;

      scene = new THREE.Scene();
      camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
      camera.position.set(0, 0.9, 6.4);

      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(width, height);
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.18;

      container.innerHTML = "";
      container.appendChild(renderer.domElement);

      const isCoarsePointer =
        typeof window !== "undefined" &&
        window.matchMedia?.("(pointer: coarse)").matches;

      controls = new OrbitControls(camera, renderer.domElement);
      controls.enableDamping = true;
      controls.dampingFactor = 0.06;
      controls.enablePan = false;
      controls.enableZoom = !isCoarsePointer;
      controls.minDistance = 3.8;
      controls.maxDistance = 9.8;
      controls.rotateSpeed = 0.75;

      // Lighting
      const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
      scene.add(ambientLight);

      const keyLight = new THREE.PointLight(stateRef.current.theme.hexPrimary, 40, 26);
      keyLight.position.set(4, 4, 4);
      scene.add(keyLight);

      const rimLight = new THREE.PointLight(stateRef.current.theme.hexSecondary, 32, 26);
      rimLight.position.set(-4, -3, 3);
      scene.add(rimLight);

      // Root group
      const rootGroup = new THREE.Group();
      scene.add(rootGroup);

      // AI Venture Neural Core (outer faceted shell + inner counter-rotating crystal)
      const coreGeo = track(new THREE.IcosahedronGeometry(1.06, 1));
      const coreMat = track(
        new THREE.MeshStandardMaterial({
          color: 0x0f172a,
          emissive: stateRef.current.theme.hexPrimary,
          emissiveIntensity: 0.45,
          roughness: 0.22,
          metalness: 0.86,
          flatShading: true,
        })
      );
      const coreMesh = new THREE.Mesh(coreGeo, coreMat);
      coreMesh.userData = {
        kind: "core",
        label: "AI Venture Core",
        detail: "Click to pulse the Learn → Monetize pipeline",
      };
      rootGroup.add(coreMesh);

      const innerCrystalGeo = track(new THREE.OctahedronGeometry(0.62, 0));
      const innerCrystalMat = track(
        new THREE.MeshStandardMaterial({
          color: 0xffffff,
          emissive: stateRef.current.theme.hexSecondary,
          emissiveIntensity: 1.1,
          roughness: 0.15,
          metalness: 0.5,
          transparent: true,
          opacity: 0.85,
        })
      );
      const innerCrystal = new THREE.Mesh(innerCrystalGeo, innerCrystalMat);
      rootGroup.add(innerCrystal);

      // Outer wireframe AI lattice
      const cageGeo = track(new THREE.IcosahedronGeometry(1.46, 1));
      const cageMat = track(
        new THREE.MeshBasicMaterial({
          color: stateRef.current.theme.hexPrimary,
          wireframe: true,
          transparent: true,
          opacity: 0.35,
        })
      );
      const cageMesh = new THREE.Mesh(cageGeo, cageMat);
      rootGroup.add(cageMesh);

      // Tilted Venture Pipeline Ring (Learn -> Build -> Launch -> Validate -> Monetize)
      const pipelinePlane = new THREE.Group();
      pipelinePlane.rotation.x = Math.PI * 0.16;
      pipelinePlane.rotation.z = -Math.PI * 0.08;
      rootGroup.add(pipelinePlane);

      const pipelineRadius = 2.38;
      const ringGeo1 = track(new THREE.TorusGeometry(pipelineRadius, 0.026, 16, 110));
      const ringMat1 = track(
        new THREE.MeshStandardMaterial({
          color: stateRef.current.theme.hexPrimary,
          emissive: stateRef.current.theme.hexPrimary,
          emissiveIntensity: 0.7,
          roughness: 0.28,
          metalness: 0.72,
        })
      );
      const ring1 = new THREE.Mesh(ringGeo1, ringMat1);
      ring1.rotation.x = Math.PI / 2;
      pipelinePlane.add(ring1);

      // Secondary gyroscope ring
      const ringGeo2 = track(new THREE.TorusGeometry(2.68, 0.016, 16, 96));
      const ringMat2 = track(
        new THREE.MeshStandardMaterial({
          color: stateRef.current.theme.hexSecondary,
          emissive: stateRef.current.theme.hexSecondary,
          emissiveIntensity: 0.5,
          transparent: true,
          opacity: 0.65,
        })
      );
      const ring2 = new THREE.Mesh(ringGeo2, ringMat2);
      ring2.rotation.x = -Math.PI * 0.35;
      ring2.rotation.y = Math.PI * 0.22;
      rootGroup.add(ring2);

      // 5 Venture Stage Nodes along the pipeline ring
      const nodeGeo = track(new THREE.OctahedronGeometry(0.24, 1));
      const haloGeo = track(new THREE.TorusGeometry(0.36, 0.015, 12, 36));

      const nodeMeshes = ORBIT_NODES.map((node, index) => {
        const mat = track(
          new THREE.MeshStandardMaterial({
            color: 0xffffff,
            emissive: stateRef.current.theme.hexSecondary,
            emissiveIntensity: 0.75,
            roughness: 0.18,
            metalness: 0.6,
          })
        );
        const mesh = new THREE.Mesh(nodeGeo, mat);

        const haloMat = track(
          new THREE.MeshBasicMaterial({
            color: stateRef.current.theme.hexPrimary,
            transparent: true,
            opacity: 0.25,
          })
        );
        const halo = new THREE.Mesh(haloGeo, haloMat);
        halo.rotation.x = Math.PI / 2;
        mesh.add(halo);

        const angle = (index / ORBIT_NODES.length) * Math.PI * 2;
        mesh.userData = {
          kind: "node",
          node,
          baseAngle: angle,
          halo,
        };
        pipelinePlane.add(mesh);
        return mesh;
      });

      // Traveling Catalyst Spark racing along Learn -> Build -> Launch -> Validate -> Monetize
      const sparkGeo = track(new THREE.SphereGeometry(0.085, 14, 14));
      const sparkMat = track(
        new THREE.MeshBasicMaterial({
          color: 0xffffff,
        })
      );
      const sparkMesh = new THREE.Mesh(sparkGeo, sparkMat);
      pipelinePlane.add(sparkMesh);

      // Ambient AI particle field
      const particleCount = 340;
      const positions = new Float32Array(particleCount * 3);
      for (let i = 0; i < particleCount; i++) {
        const radius = 3.2 + Math.random() * 4.5;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
        positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
        positions[i * 3 + 2] = radius * Math.cos(phi);
      }
      const particleGeo = track(new THREE.BufferGeometry());
      particleGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      const particleMat = track(
        new THREE.PointsMaterial({
          color: stateRef.current.theme.hexPrimary,
          size: 0.045,
          transparent: true,
          opacity: 0.7,
        })
      );
      const particles = new THREE.Points(particleGeo, particleMat);
      scene.add(particles);

      // Raycasting for hover + click
      const raycaster = new THREE.Raycaster();
      const pointer = new THREE.Vector2(99, 99);
      const pointerParallax = new THREE.Vector2(0, 0);
      let downPos = { x: 0, y: 0 };

      const getIntersectables = () => [coreMesh, ...nodeMeshes];

      const updatePointer = (event) => {
        const rect = renderer.domElement.getBoundingClientRect();
        const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        const ny = -((event.clientY - rect.top) / rect.height) * 2 + 1;
        pointer.set(nx, ny);
        pointerParallax.set(nx * 0.25, ny * 0.2);
      };

      const onPointerMove = (event) => {
        updatePointer(event);
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(getIntersectables(), false);
        if (hits.length > 0) {
          const hit = hits[0].object;
          renderer.domElement.style.cursor = "pointer";
          if (hit.userData.kind === "node") {
            const n = hit.userData.node;
            setHoveredNode({
              id: n.id,
              label: `${n.step}. ${n.label}`,
              detail: n.detail,
            });
          } else {
            setHoveredNode({
              id: "core",
              label: hit.userData.label,
              detail: hit.userData.detail,
            });
          }
        } else {
          renderer.domElement.style.cursor = "grab";
          setHoveredNode(null);
        }
      };

      const onPointerDown = (event) => {
        downPos = { x: event.clientX, y: event.clientY };
        renderer.domElement.style.cursor = "grabbing";
      };

      const onPointerUp = (event) => {
        const dist = Math.hypot(event.clientX - downPos.x, event.clientY - downPos.y);
        if (dist > 6) return;

        updatePointer(event);
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(getIntersectables(), false);
        if (hits.length > 0) {
          const hit = hits[0].object;
          triggerPulse();
          if (hit.userData.kind === "node" && onNodeSelect) {
            onNodeSelect(hit.userData.node);
          }
        }
      };

      const onPointerLeave = () => {
        pointer.set(99, 99);
        pointerParallax.set(0, 0);
        setHoveredNode(null);
      };

      renderer.domElement.addEventListener("pointermove", onPointerMove);
      renderer.domElement.addEventListener("pointerdown", onPointerDown);
      renderer.domElement.addEventListener("pointerup", onPointerUp);
      renderer.domElement.addEventListener("pointerleave", onPointerLeave);

      resizeObserver = new ResizeObserver((entries) => {
        for (const entry of entries) {
          const nextW = entry.contentRect.width;
          const nextH = entry.contentRect.height;
          if (nextW > 0 && nextH > 0) {
            camera.aspect = nextW / nextH;
            camera.updateProjectionMatrix();
            renderer.setSize(nextW, nextH);
          }
        }
      });
      resizeObserver.observe(container);

      const clock = new THREE.Clock();
      let elapsed = 0;
      let pipelineAngle = 0;
      let sparkAngle = 0;
      const targetColor = new THREE.Color();
      const targetSecondary = new THREE.Color();
      const clamp01 = (v) => Math.max(0, Math.min(1, v));
      const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

      const animate = () => {
        frameId = requestAnimationFrame(animate);
        const delta = Math.min(clock.getDelta(), 0.05);
        elapsed += delta;
        const st = stateRef.current;

        if (st.reducedMotion || st.introPhase === "settled") {
          st.formation = 1;
        } else if (st.introPhase === "title" || st.introPhase === "title-exit") {
          st.formation = 0;
        } else if (st.introPhase === "forming") {
          st.formation = Math.min(1, st.formation + delta / 2.4);
        } else {
          st.formation = Math.min(1, st.formation + delta / 0.35);
        }

        const coreT = easeOutCubic(clamp01(st.formation / 0.42));
        const latticeT = easeOutCubic(clamp01((st.formation - 0.16) / 0.48));
        const sparkT = clamp01((st.formation - 0.65) / 0.35);
        const formingSpinBoost = st.introPhase === "forming" ? 1 + (1 - st.formation) * 0.65 : 1;

        if (st.resetRequested) {
          camera.position.lerp(new THREE.Vector3(0, 0.9, 6.4), 0.14);
          controls.target.lerp(new THREE.Vector3(0, 0, 0), 0.14);
          if (camera.position.distanceTo(new THREE.Vector3(0, 0.9, 6.4)) < 0.05) {
            camera.position.set(0, 0.9, 6.4);
            controls.target.set(0, 0, 0);
            st.resetRequested = false;
          }
        }

        targetColor.setHex(st.theme.hexPrimary);
        targetSecondary.setHex(st.theme.hexSecondary);
        coreMat.emissive.lerp(targetColor, 0.08);
        innerCrystalMat.emissive.lerp(targetSecondary, 0.08);
        cageMat.color.lerp(targetColor, 0.08);
        ringMat1.color.lerp(targetColor, 0.08);
        ringMat1.emissive.lerp(targetColor, 0.08);
        ringMat2.color.lerp(targetSecondary, 0.08);
        ringMat2.emissive.lerp(targetSecondary, 0.08);
        particleMat.color.lerp(targetColor, 0.08);
        keyLight.color.lerp(targetColor, 0.08);
        rimLight.color.lerp(targetSecondary, 0.08);

        const isBlueprint = st.mode === "blueprint";
        const isLaunch = st.mode === "launch";
        const isLight = st.colorMode === "light";

        coreMat.wireframe = isBlueprint;
        coreMat.color.setHex(isLight ? 0x1e293b : 0x0f172a);

        const targetCageScale = isLaunch ? 1.28 : isBlueprint ? 1.12 : 1;
        const pulseScale = 1 + st.pulseEnergy * 0.22;
        coreMesh.scale.setScalar(Math.max(0.001, coreT * pulseScale));
        innerCrystal.scale.setScalar(Math.max(0.001, coreT * (1 + st.pulseEnergy * 0.35)));
        cageMesh.scale.lerp(
          new THREE.Vector3(
            Math.max(0.001, latticeT * targetCageScale * pulseScale),
            Math.max(0.001, latticeT * targetCageScale * pulseScale),
            Math.max(0.001, latticeT * targetCageScale * pulseScale)
          ),
          0.12
        );
        cageMat.opacity = (isBlueprint ? 0.8 : isLaunch ? 0.55 : isLight ? 0.5 : 0.32) * latticeT;
        particleMat.opacity = (isLight ? 0.85 : 0.7) * clamp01(st.formation * 1.4);
        coreMat.emissiveIntensity = (isLight ? 0.55 : 0.45) + st.pulseEnergy * 1.1;

        st.pulseEnergy *= 0.92;
        if (st.pulseEnergy < 0.005) st.pulseEnergy = 0;

        const motionFactor = st.reducedMotion ? 0.12 : st.autoSpin ? 1 : 0.15;
        const speedBoost = (isLaunch ? 1.7 : 1) * formingSpinBoost;

        coreMesh.rotation.y += 0.0024 * motionFactor * speedBoost;
        coreMesh.rotation.x += 0.001 * motionFactor * speedBoost;
        innerCrystal.rotation.y -= 0.005 * motionFactor * speedBoost;
        innerCrystal.rotation.z += 0.003 * motionFactor;
        cageMesh.rotation.y -= 0.0018 * motionFactor * speedBoost;
        cageMesh.rotation.z += 0.001 * motionFactor;

        ring2.scale.setScalar(Math.max(0.001, latticeT));
        ring2.rotation.y -= 0.0024 * motionFactor * speedBoost;
        ring2.rotation.z += 0.0015 * motionFactor;

        // Sequential Venture Pipeline Orbit + Traveling Catalyst Spark
        const orbitRadius = pipelineRadius + (isLaunch ? 0.24 : 0) + st.pulseEnergy * 0.2;
        const ringScale = (orbitRadius / pipelineRadius) * Math.max(0.001, latticeT);
        ring1.scale.set(ringScale, ringScale, Math.max(0.001, latticeT));

        pipelineAngle += delta * 0.14 * motionFactor * speedBoost;
        sparkAngle += delta * 0.62 * motionFactor * speedBoost;

        sparkMesh.scale.setScalar(Math.max(0.001, sparkT));
        sparkMesh.position.set(
          Math.cos(sparkAngle) * orbitRadius,
          Math.sin(sparkAngle * 2) * 0.06,
          Math.sin(sparkAngle) * orbitRadius
        );
        sparkMat.color.copy(isLight ? targetColor : new THREE.Color(0xffffff));

        nodeMeshes.forEach((mesh, idx) => {
          const { baseAngle, node, halo } = mesh.userData;
          const angle = baseAngle + pipelineAngle;
          const bob = Math.sin(elapsed * 0.9 + idx * 1.1) * 0.11;
          const nodeT = easeOutCubic(clamp01((st.formation - (0.38 + idx * 0.09)) / 0.26));

          mesh.position.set(
            Math.cos(angle) * orbitRadius,
            bob,
            Math.sin(angle) * orbitRadius
          );
          mesh.rotation.y += 0.009 * motionFactor;
          mesh.rotation.x += 0.005 * motionFactor;

          const angleDiff = Math.abs(Math.atan2(Math.sin(sparkAngle - angle), Math.cos(sparkAngle - angle)));
          const sparkBoost = Math.max(0, 1 - angleDiff / 0.65);

          const isSelected = st.activeNodeId === node.id;
          const targetNodeScale = Math.max(
            0.001,
            nodeT * (isSelected ? 1.48 : 1 + sparkBoost * 0.24)
          );
          mesh.scale.lerp(
            new THREE.Vector3(targetNodeScale, targetNodeScale, targetNodeScale),
            0.16
          );
          mesh.material.emissive.lerp(isSelected ? targetColor : targetSecondary, 0.14);
          mesh.material.emissiveIntensity = (isSelected ? 1.45 : 0.72) + sparkBoost * 0.75;
          halo.material.color.lerp(targetColor, 0.12);
          halo.material.opacity = (isSelected ? 0.85 : 0.22 + sparkBoost * 0.45) * nodeT;
          halo.rotation.z += 0.008 * motionFactor;
        });

        rootGroup.position.x = THREE.MathUtils.lerp(rootGroup.position.x, pointerParallax.x, 0.05);
        rootGroup.position.y = THREE.MathUtils.lerp(rootGroup.position.y, pointerParallax.y, 0.05);
        particles.rotation.y += 0.0004 * motionFactor;

        controls.update();
        renderer.render(scene, camera);
      };

      animate();
      onReadyRef.current?.();

      return () => {
        cancelAnimationFrame(frameId);
        resizeObserver?.disconnect();
        renderer.domElement.removeEventListener("pointermove", onPointerMove);
        renderer.domElement.removeEventListener("pointerdown", onPointerDown);
        renderer.domElement.removeEventListener("pointerup", onPointerUp);
        renderer.domElement.removeEventListener("pointerleave", onPointerLeave);
        controls.dispose();
        disposables.forEach((item) => item.dispose?.());
        renderer.dispose();
      };
    } catch {
      setWebglError(true);
      onReadyRef.current?.();
    }
  }, [onNodeSelect]);

  const isSoloForming = introPhase !== "docking" && introPhase !== "settled";

  return (
    <div className={`scene-3d-shell ${isSoloForming ? "is-solo-forming" : ""}`}>
      <div className={`scene-3d-chrome ${isSoloForming ? "is-hidden" : ""}`}>
        <div className="scene-3d-topbar">
          <span className="scene-3d-badge">
            <span className="pulse-dot" />
            AI Venture Reactor
          </span>
        </div>
      </div>

      {webglError ? (
        <div className="scene-3d-fallback">
          <p>3D WebGL preview unavailable on this device.</p>
          <p className="muted-text">Explore our venture stages and founding team below.</p>
        </div>
      ) : (
        <div ref={mountRef} className="scene-3d-canvas" aria-label="Interactive 3D AI Venture Reactor" />
      )}

      {hoveredNode && !isSoloForming && (
        <div className="scene-3d-tooltip" role="status">
          <strong>{hoveredNode.label}</strong>
          <span>{hoveredNode.detail}</span>
        </div>
      )}

      <div className={`scene-3d-chrome ${isSoloForming ? "is-hidden" : ""}`}>
        <div className="scene-3d-controls">
          <div className="scene-3d-modes" role="group" aria-label="3D scene mode">
            {SCENE_MODES.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setMode(item.id);
                  triggerPulse();
                }}
                className={`hud-pill ${mode === item.id ? "is-active" : ""}`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="scene-3d-actions">
            <button type="button" onClick={triggerPulse} className="hud-pill">
              Pulse ({pulseCount})
            </button>
            <button
              type="button"
              onClick={() => setAutoSpin((s) => !s)}
              className={`hud-pill ${autoSpin ? "is-active" : ""}`}
            >
              {autoSpin ? "Spin: On" : "Spin: Off"}
            </button>
            <button type="button" onClick={resetCamera} className="hud-pill">
              Reset View
            </button>
          </div>
        </div>

        <p className="scene-3d-hint">
          Drag to orbit • Scroll to zoom • Click any stage (Learn → Monetize)
        </p>
      </div>
    </div>
  );
}
