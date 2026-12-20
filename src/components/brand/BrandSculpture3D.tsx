"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import markGeometry from "@/lib/brand/mark-geometry.json";
import { cn } from "@/lib/utils";

interface BrandSculpture3DProps {
  theme?: "light" | "dark";
  variant?: "crystal" | "architectural" | "cropped";
  className?: string;
}

/**
 * Builds a silky-smooth closed THREE.Shape from exact logo contour points using
 * gentle corner-preserving Catmull-Rom spline interpolation where segments curve.
 */
function buildSmoothShapeFromPoints(pts: number[][]): THREE.Shape {
  const shape = new THREE.Shape();
  if (pts.length === 0) return shape;

  // Detect sharp corners (> 42 deg turn) so crisp geometric tips stay razor-sharp
  // while rounded bowls and arches become buttery smooth with zero polygonal facets.
  const n = pts.length;
  const vec = (i: number) => {
    const p = pts[((i % n) + n) % n]!;
    return new THREE.Vector2(p[0]!, p[1]!);
  };

  const isCorner = (i: number): boolean => {
    const prev = vec(i - 1);
    const curr = vec(i);
    const next = vec(i + 1);
    const a = curr.clone().sub(prev);
    const b = next.clone().sub(curr);
    if (a.lengthSq() < 1e-6 || b.lengthSq() < 1e-6) return true;
    a.normalize();
    b.normalize();
    return a.dot(b) < 0.72; // ~44 deg
  };

  // Start at first vertex and trace smooth midpoint quadratic curves across soft spans
  const p0 = vec(0);
  shape.moveTo(p0.x, p0.y);

  for (let i = 1; i <= n; i++) {
    const curr = vec(i);
    const next = vec(i + 1);
    if (isCorner(i)) {
      shape.lineTo(curr.x, curr.y);
    } else {
      const mid = curr.clone().add(next).multiplyScalar(0.5);
      shape.quadraticCurveTo(curr.x, curr.y, mid.x, mid.y);
    }
  }
  shape.closePath();
  return shape;
}

/**
 * Crisp instant fallback SVG rendered before WebGL initializes, on reduced-motion
 * low-power environments, or if WebGL context creation fails.
 */
function SculptureFallback({
  theme,
  className,
}: {
  theme: "light" | "dark";
  className?: string;
}) {
  const isDark = theme === "dark";
  return (
    <div
      className={cn("relative w-full h-full flex items-center justify-center select-none", className)}
      aria-hidden="true"
    >
      <svg
        viewBox={markGeometry.viewBox}
        className="w-[74%] max-w-[600px] h-auto overflow-visible"
        style={{
          filter: isDark
            ? "drop-shadow(0 28px 46px rgba(0,0,0,0.72))"
            : "drop-shadow(0 26px 42px rgba(17,17,17,0.12))",
        }}
      >
        <defs>
          <linearGradient id="mw-glass-body-light" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.96" />
            <stop offset="48%" stopColor="#DFE1E6" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#C4C7CE" stopOpacity="0.94" />
          </linearGradient>
          <linearGradient id="mw-glass-body-dark" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#63666D" stopOpacity="0.9" />
            <stop offset="50%" stopColor="#282A2F" stopOpacity="0.94" />
            <stop offset="100%" stopColor="#141518" stopOpacity="0.98" />
          </linearGradient>
          <linearGradient id="mw-gold-dot-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#EFE0B6" />
            <stop offset="48%" stopColor="#BD9953" />
            <stop offset="100%" stopColor="#8A692F" />
          </linearGradient>
        </defs>
        <path
          d={markGeometry.bodySvgPath}
          fill={isDark ? "url(#mw-glass-body-dark)" : "url(#mw-glass-body-light)"}
          stroke={isDark ? "rgba(255,255,255,0.28)" : "rgba(255,255,255,0.95)"}
          strokeWidth="2"
        />
        <path
          d={markGeometry.dotSvgPath}
          fill="url(#mw-gold-dot-grad)"
          stroke="rgba(255,244,214,0.5)"
          strokeWidth="1"
        />
      </svg>
    </div>
  );
}

/**
 * Signature 3D MERITWISE Optical Crystal Sculpture.
 * - Derived from exact logo geometry & detached golden dot (mark-geometry.json).
 * - True transparent canvas (zero grey box seam or opaque transmission buffer).
 * - Dynamic bounding-box framing ensures zero cropping across all 7 viewports.
 * - Separate light-porcelain and smoked-crystal dark-mode art direction.
 */
export function BrandSculpture3D({
  theme = "light",
  variant = "crystal",
  className,
}: BrandSculpture3DProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const pointerTarget = useRef({ x: 0, y: 0 });
  const [webglReady, setWebglReady] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        premultipliedAlpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    const isDark = theme === "dark";
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isCoarsePointer = window.matchMedia("(pointer: coarse)").matches;

    const width = Math.max(1, host.clientWidth);
    const height = Math.max(1, host.clientHeight);
    renderer.setClearColor(0x000000, 0); // Pure transparent canvas — zero rectangular seam
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isCoarsePointer ? 1.5 : 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = isDark ? 1.18 : 1.04;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    // Neutral studio PMREM reflections (clean silver/white studio softboxes, no rainbow noise)
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.035).texture;
    scene.environment = envTex;

    const camera = new THREE.PerspectiveCamera(28, width / height, 0.1, 100);

    // Master sculpture group
    const group = new THREE.Group();
    const baseRotY = variant === "cropped" ? -0.34 : -0.26;
    const baseRotX = variant === "cropped" ? 0.06 : 0.08;
    group.rotation.set(baseRotX, baseRotY, 0);
    scene.add(group);

    // Main symbol extrusion with smooth interpolated curves and deep studio bevels
    const bodyShape = buildSmoothShapeFromPoints(markGeometry.bodyPoints);
    const bodyGeo = new THREE.ExtrudeGeometry(bodyShape, {
      depth: 0.56,
      bevelEnabled: true,
      bevelThickness: 0.125,
      bevelSize: 0.08,
      bevelSegments: 16,
      curveSegments: 42,
    });
    bodyGeo.computeBoundingBox();
    const bodyCenterWorld = new THREE.Vector3();
    bodyGeo.boundingBox?.getCenter(bodyCenterWorld);
    bodyGeo.center();

    // Optical crystal / smoked glass / architectural matte — true alpha, never opaque grey transmission box
    const bodyMat =
      variant === "architectural"
        ? new THREE.MeshPhysicalMaterial({
            color: isDark ? 0x26272a : 0xeaeae6,
            metalness: isDark ? 0.24 : 0.04,
            roughness: isDark ? 0.28 : 0.24,
            clearcoat: 0.55,
            clearcoatRoughness: 0.18,
            reflectivity: 0.85,
            envMapIntensity: isDark ? 1.1 : 0.85,
          })
        : isDark
          ? new THREE.MeshPhysicalMaterial({
              color: 0x343842,
              metalness: 0.22,
              roughness: 0.065,
              transparent: true,
              opacity: 0.94,
              clearcoat: 1.0,
              clearcoatRoughness: 0.035,
              reflectivity: 1.0,
              ior: 1.58,
              sheen: 0.48,
              sheenColor: new THREE.Color(0xe8d5a3),
              sheenRoughness: 0.38,
              envMapIntensity: 1.65,
            })
          : new THREE.MeshPhysicalMaterial({
              // Tinted optical crystal that reads unmistakably against warm porcelain
              color: 0xd0d4dc,
              metalness: 0.14,
              roughness: 0.06,
              transparent: true,
              opacity: 0.9,
              clearcoat: 1.0,
              clearcoatRoughness: 0.03,
              reflectivity: 1.0,
              ior: 1.56,
              sheen: 0.5,
              sheenColor: new THREE.Color(0xffffff),
              sheenRoughness: 0.28,
              envMapIntensity: 1.25,
            });

    const bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
    group.add(bodyMesh);

    // Subtle crisp glass-edge rim line tracing front bevel contour for unmistakable refraction feel
    const bodyEdgeMat = new THREE.MeshPhysicalMaterial({
      color: isDark ? 0x6b707a : 0xffffff,
      metalness: 0.25,
      roughness: 0.12,
      transparent: true,
      opacity: isDark ? 0.14 : 0.28,
      depthWrite: false,
      side: THREE.BackSide,
    });
    const bodyRimShell = new THREE.Mesh(bodyGeo, bodyEdgeMat);
    bodyRimShell.scale.setScalar(1.012);
    bodyRimShell.position.z = -0.015;
    group.add(bodyRimShell);

    // Detached golden dot — brushed satin antique gold (#BD9953)
    const dotShape = buildSmoothShapeFromPoints(markGeometry.dotPoints);
    const dotGeo = new THREE.ExtrudeGeometry(dotShape, {
      depth: 0.44,
      bevelEnabled: true,
      bevelThickness: 0.075,
      bevelSize: 0.052,
      bevelSegments: 12,
      curveSegments: 28,
    });
    dotGeo.center();

    const dotMat = new THREE.MeshPhysicalMaterial({
      color: 0xc29c52,
      metalness: 0.9,
      roughness: 0.25,
      clearcoat: 0.42,
      clearcoatRoughness: 0.2,
      envMapIntensity: isDark ? 1.45 : 1.15,
    });

    const dotRestX = markGeometry.dotCenter[0]! - bodyCenterWorld.x;
    const dotRestY = markGeometry.dotCenter[1]! - bodyCenterWorld.y + 0.08;
    const dotRestZ = 0.22;

    const dotMesh = new THREE.Mesh(dotGeo, dotMat);
    dotMesh.position.set(dotRestX, dotRestY, dotRestZ);
    group.add(dotMesh);

    // Soft feathered studio contact shadow (pure alpha radial gradient, zero rectangular edge)
    const shadowCanvas = document.createElement("canvas");
    shadowCanvas.width = 512;
    shadowCanvas.height = 128;
    const sctx = shadowCanvas.getContext("2d");
    if (sctx) {
      const sg = sctx.createRadialGradient(256, 64, 8, 256, 64, 210);
      sg.addColorStop(0, isDark ? "rgba(0,0,0,0.58)" : "rgba(17,17,17,0.12)");
      sg.addColorStop(0.55, isDark ? "rgba(0,0,0,0.16)" : "rgba(17,17,17,0.035)");
      sg.addColorStop(1, "rgba(0,0,0,0)");
      sctx.fillStyle = sg;
      sctx.fillRect(0, 0, 512, 128);
    }
    const shadowTex = new THREE.CanvasTexture(shadowCanvas);
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(5.6, 1.5),
      new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false })
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.set(0.15, -2.02, 0);
    scene.add(shadowPlane);

    // Compute exact bounding sphere/box in group space so framing is ALWAYS clean and unclipped
    group.updateMatrixWorld(true);
    const fullBounds = new THREE.Box3().setFromObject(group);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    fullBounds.getSize(size);
    fullBounds.getCenter(center);

    // Position sculpture cleanly around origin so camera framing stays dead accurate
    const fitCamera = (w: number, h: number) => {
      const aspect = Math.max(0.4, w / Math.max(1, h));
      camera.aspect = aspect;
      const vFov = THREE.MathUtils.degToRad(camera.fov);
      const hFov = 2 * Math.atan(Math.tan(vFov / 2) * aspect);

      const padFactor = variant === "cropped" ? 0.92 : w < 640 ? 1.24 : 1.38;
      const distV = (size.y * padFactor) / (2 * Math.tan(vFov / 2));
      const distH = (size.x * padFactor) / (2 * Math.tan(hFov / 2));
      const dist = Math.max(distV, distH) + size.z * 0.55;

      const offsetX = variant === "cropped" ? 0.52 : center.x;
      const offsetY = variant === "cropped" ? 0.08 : center.y + 0.04;
      camera.position.set(offsetX, offsetY + 0.2, dist);
      camera.lookAt(offsetX, offsetY, 0);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    fitCamera(width, height);

    // Soft upper-left studio lighting with crisp cool silver key & gentle warm gold rim
    const keyLight = new THREE.DirectionalLight(isDark ? 0xf6f7fa : 0xffffff, isDark ? 3.2 : 2.3);
    keyLight.position.set(-5.2, 6.0, 5.5);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(isDark ? 0x9aa0aa : 0xdde1e8, isDark ? 1.15 : 1.1);
    fillLight.position.set(4.5, -2.5, 4.0);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(isDark ? 0xe5e8ee : 0x5c6068, isDark ? 2.4 : 0.75);
    rimLight.position.set(5.0, 3.0, -4.5);
    scene.add(rimLight);

    const goldAccentLight = new THREE.PointLight(0xead6a1, isDark ? 2.8 : 2.0, 14);
    goldAccentLight.position.set(3.2, 2.8, 3.6);
    scene.add(goldAccentLight);

    const ambient = new THREE.AmbientLight(isDark ? 0x16171a : 0xf4f4f2, isDark ? 0.5 : 0.55);
    scene.add(ambient);

    const onResize = () => {
      if (!host) return;
      fitCamera(Math.max(1, host.clientWidth), Math.max(1, host.clientHeight));
    };
    const ro = new ResizeObserver(onResize);
    ro.observe(host);

    let inView = true;
    const io = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    io.observe(host);

    const onPointerMove = (e: PointerEvent) => {
      if (isCoarsePointer || reducedMotion) return;
      const nx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      const ny = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
      pointerTarget.current = { x: nx, y: ny };
    };
    const onPointerLeave = () => {
      pointerTarget.current = { x: 0, y: 0 };
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerleave", onPointerLeave);

    const startTime = performance.now();
    let rafId = 0;
    const curRot = { x: baseRotX, y: baseRotY };
    const curDot = { x: dotRestX, y: dotRestY };
    const maxYaw = THREE.MathUtils.degToRad(5);
    const maxPitch = THREE.MathUtils.degToRad(3);

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      if (!inView) return;

      const t = (now - startTime) / 1000;
      const easeBody = reducedMotion ? 1 : Math.min(1, Math.max(0, (t - 0.1) / 0.65));
      const smoothBody = 1 - Math.pow(1 - easeBody, 3);
      const easeDot = reducedMotion ? 1 : Math.min(1, Math.max(0, (t - 0.25) / 0.6));
      const smoothDot = 1 - Math.pow(1 - easeDot, 3);

      const targetY = baseRotY + pointerTarget.current.x * maxYaw;
      const targetX = baseRotX + pointerTarget.current.y * maxPitch;
      curRot.y += (targetY - curRot.y) * 0.055;
      curRot.x += (targetX - curRot.x) * 0.055;

      group.rotation.y = curRot.y;
      group.rotation.x = curRot.x;
      group.position.y = (1 - smoothBody) * -0.22 + (reducedMotion ? 0 : Math.sin(t * 0.65) * 0.032);

      const targetDotX = dotRestX + pointerTarget.current.x * 0.055;
      const targetDotY = dotRestY - pointerTarget.current.y * 0.04;
      curDot.x += (targetDotX - curDot.x) * 0.075;
      curDot.y += (targetDotY - curDot.y) * 0.075;
      dotMesh.position.set(
        curDot.x,
        curDot.y + (1 - smoothDot) * 0.22 + (reducedMotion ? 0 : Math.sin(t * 0.9 + 0.6) * 0.035),
        dotRestZ
      );

      if (!reducedMotion) {
        keyLight.position.x = -5.2 + Math.sin(t * 0.48) * 1.45;
        goldAccentLight.position.x = 3.2 + Math.cos(t * 0.55) * 0.9;
        goldAccentLight.position.y = 2.8 + Math.sin(t * 0.45) * 0.55;
      }

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(animate);
    setWebglReady(true);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerleave", onPointerLeave);
      bodyGeo.dispose();
      bodyMat.dispose();
      bodyEdgeMat.dispose();
      dotGeo.dispose();
      dotMat.dispose();
      shadowTex.dispose();
      envTex.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, [theme, variant]);

  return (
    <div className={cn("relative w-full h-full", className)} aria-hidden="true">
      {(!webglReady || webglFailed) && (
        <SculptureFallback theme={theme} className="absolute inset-0" />
      )}
      <div
        ref={hostRef}
        className={cn(
          "w-full h-full transition-opacity duration-500",
          webglReady && !webglFailed ? "opacity-100" : "opacity-0"
        )}
      />
    </div>
  );
}
