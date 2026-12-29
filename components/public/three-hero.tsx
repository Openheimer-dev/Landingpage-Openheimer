"use client";

import { useEffect, useRef } from "react";
import type * as Three from "three";

export function ThreeHero({ label }: { label: string }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas) return;

    let disposed = false;
    let raf = 0;
    let cleanup: (() => void) | undefined;

    const notifyReady = () => {
      window.dispatchEvent(new Event("oh:scene-ready"));
    };

    const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const mobileQuery = window.matchMedia("(max-width: 767px)");

    (async () => {
      try {
        const THREE = await import("three");
        if (disposed) return;

        let renderer: Three.WebGLRenderer;
        try {
          renderer = new THREE.WebGLRenderer({
            canvas,
            alpha: true,
            antialias: !mobileQuery.matches,
            powerPreference: "high-performance",
          });
        } catch {
          host.dataset.failed = "true";
          notifyReady();
          return;
        }

        const mobile = mobileQuery.matches;
        renderer.setPixelRatio(
          Math.min(window.devicePixelRatio || 1, mobile ? 1.25 : 1.75),
        );
        renderer.setClearColor(0x000000, 0);

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
        camera.position.set(0, 0.05, 7.4);
        camera.lookAt(0, 0, 0);

        scene.add(new THREE.AmbientLight(0x8ea4bd, 0.72));

        const keyLight = new THREE.DirectionalLight(0xfff0d6, 2.8);
        keyLight.position.set(4.5, 5.5, 6);
        scene.add(keyLight);

        const rimLight = new THREE.PointLight(0xe8d8be, 22, 32);
        rimLight.position.set(-4, -2.5, 4.5);
        scene.add(rimLight);

        const fillLight = new THREE.PointLight(0x6f8ca8, 10, 26);
        fillLight.position.set(2.5, -4, -3);
        scene.add(fillLight);

        const group = new THREE.Group();
        scene.add(group);

        const coreGeometry = new THREE.IcosahedronGeometry(1.42, 1);
        const coreMaterial = new THREE.MeshStandardMaterial({
          color: 0xe8d8be,
          roughness: 0.32,
          metalness: 0.42,
          flatShading: true,
        });
        const core = new THREE.Mesh(coreGeometry, coreMaterial);
        group.add(core);

        const wireGeometry = new THREE.IcosahedronGeometry(1.467, 1);
        const wireMaterial = new THREE.MeshBasicMaterial({
          color: 0x0b1728,
          wireframe: true,
          transparent: true,
          opacity: 0.28,
        });
        const wire = new THREE.Mesh(wireGeometry, wireMaterial);
        group.add(wire);

        const ringConfig = [
          {
            radius: 2.35,
            tube: 0.018,
            color: 0xe8d8be,
            opacity: 0.86,
            tilt: [Math.PI / 2.25, 0.32, 0.22] as const,
            speed: 0.12,
            phase: 0.3,
            bead: 0.085,
          },
          {
            radius: 2.95,
            tube: 0.012,
            color: 0x92a9bf,
            opacity: 0.62,
            tilt: [Math.PI / 2.85, -0.5, 0.62] as const,
            speed: -0.085,
            phase: 2.1,
            bead: 0.06,
          },
          {
            radius: 3.55,
            tube: 0.008,
            color: 0xe8d8be,
            opacity: 0.38,
            tilt: [Math.PI / 1.9, 0.88, -0.2] as const,
            speed: 0.055,
            phase: 4.2,
            bead: 0.045,
          },
        ];

        const ringGeometries: Three.BufferGeometry[] = [];
        const ringMaterials: Three.Material[] = [];
        const orbits: Array<{
          orbit: Three.Group;
          bead: Three.Mesh;
          speed: number;
          phase: number;
          radius: number;
        }> = [];

        for (const config of ringConfig) {
          const orbit = new THREE.Group();
          orbit.rotation.set(config.tilt[0], config.tilt[1], config.tilt[2]);
          group.add(orbit);

          const geometry = new THREE.TorusGeometry(
            config.radius,
            config.tube,
            mobile ? 6 : 10,
            mobile ? 84 : 150,
          );
          const material = new THREE.MeshBasicMaterial({
            color: config.color,
            transparent: true,
            opacity: config.opacity,
          });
          const ring = new THREE.Mesh(geometry, material);
          orbit.add(ring);
          ringGeometries.push(geometry);
          ringMaterials.push(material);

          const beadGeometry = new THREE.SphereGeometry(
            config.bead,
            mobile ? 10 : 18,
            mobile ? 10 : 18,
          );
          const beadMaterial = new THREE.MeshBasicMaterial({
            color: config.color,
          });
          const bead = new THREE.Mesh(beadGeometry, beadMaterial);
          orbit.add(bead);
          ringGeometries.push(beadGeometry);
          ringMaterials.push(beadMaterial);

          orbits.push({
            orbit,
            bead,
            speed: config.speed,
            phase: config.phase,
            radius: config.radius,
          });
        }

        const particleCount = mobile ? 80 : 240;
        const positions = new Float32Array(particleCount * 3);
        for (let i = 0; i < particleCount; i += 1) {
          const radius = 2.1 + Math.random() * 3.6;
          const theta = Math.random() * Math.PI * 2;
          const phi = Math.acos(2 * Math.random() - 1);
          positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
          positions[i * 3 + 1] = radius * Math.cos(phi) * 0.72;
          positions[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta);
        }
        const particleGeometry = new THREE.BufferGeometry();
        particleGeometry.setAttribute(
          "position",
          new THREE.BufferAttribute(positions, 3),
        );
        const particleMaterial = new THREE.PointsMaterial({
          color: 0xe8d8be,
          size: mobile ? 0.035 : 0.028,
          transparent: true,
          opacity: 0.55,
          sizeAttenuation: true,
          depthWrite: false,
        });
        const particles = new THREE.Points(particleGeometry, particleMaterial);
        group.add(particles);

        const resize = () => {
          const width = host.clientWidth || 1;
          const height = host.clientHeight || 1;
          renderer.setSize(width, height, false);
          camera.aspect = width / height;
          camera.updateProjectionMatrix();
        };
        const resizeObserver = new ResizeObserver(resize);
        resizeObserver.observe(host);
        resize();

        const pointer = { x: 0, y: 0 };
        const smoothPointer = { x: 0, y: 0 };
        const onPointerMove = (event: PointerEvent) => {
          if (mobileQuery.matches) return;
          const rect = host.getBoundingClientRect();
          pointer.x = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
          pointer.y = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
        };
        const onPointerLeave = () => {
          pointer.x = 0;
          pointer.y = 0;
        };
        host.addEventListener("pointermove", onPointerMove, { passive: true });
        host.addEventListener("pointerleave", onPointerLeave);

        let reduced = reducedQuery.matches;
        let visible = true;
        const io = new IntersectionObserver(([entry]) => {
          visible = entry.isIntersecting;
          if (visible && reduced) renderer.render(scene, camera);
        });
        io.observe(host);

        const start = performance.now();
        const renderFrame = (now: number) => {
          if (disposed) return;
          if (!reduced) {
            const elapsed = (now - start) / 1000;
            smoothPointer.x += (pointer.x - smoothPointer.x) * 0.045;
            smoothPointer.y += (pointer.y - smoothPointer.y) * 0.045;

            group.rotation.y = elapsed * 0.085 + smoothPointer.x * 0.18;
            group.rotation.x = -0.12 + smoothPointer.y * 0.12;
            core.rotation.x = elapsed * 0.16;
            core.rotation.y = elapsed * 0.22;
            wire.rotation.copy(core.rotation);
            particles.rotation.y = elapsed * 0.02;

            for (const item of orbits) {
              const angle = elapsed * item.speed + item.phase;
              item.bead.position.set(
                Math.cos(angle) * item.radius,
                Math.sin(angle) * item.radius,
                0,
              );
              item.orbit.rotation.z =
                Math.sin(elapsed * 0.14 + item.phase) * 0.05;
            }

            camera.position.x = smoothPointer.x * 0.34;
            camera.position.y = 0.05 + smoothPointer.y * 0.24;
            camera.lookAt(0, 0, 0);
            if (visible && !document.hidden) renderer.render(scene, camera);
            raf = requestAnimationFrame(renderFrame);
          }
        };

        const renderStatic = () => {
          renderer.render(scene, camera);
        };

        const onReducedChange = () => {
          reduced = reducedQuery.matches;
          if (reduced) {
            cancelAnimationFrame(raf);
            renderStatic();
          } else {
            raf = requestAnimationFrame(renderFrame);
          }
        };
        reducedQuery.addEventListener("change", onReducedChange);

        renderStatic();
        notifyReady();
        if (!reduced) raf = requestAnimationFrame(renderFrame);

        cleanup = () => {
          cancelAnimationFrame(raf);
          reducedQuery.removeEventListener("change", onReducedChange);
          host.removeEventListener("pointermove", onPointerMove);
          host.removeEventListener("pointerleave", onPointerLeave);
          resizeObserver.disconnect();
          io.disconnect();
          coreGeometry.dispose();
          coreMaterial.dispose();
          wireGeometry.dispose();
          wireMaterial.dispose();
          ringGeometries.forEach((geometry) => geometry.dispose());
          ringMaterials.forEach((material) => material.dispose());
          particleGeometry.dispose();
          particleMaterial.dispose();
          renderer.dispose();
          renderer.forceContextLoss();
        };
      } catch {
        host.dataset.failed = "true";
        notifyReady();
      }
    })();

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      cleanup?.();
    };
  }, []);

  return (
    <div ref={hostRef} className="oh-hero-scene" role="img" aria-label={label}>
      <canvas ref={canvasRef} aria-hidden="true" />
      <div className="oh-hero-scene-fallback" aria-hidden="true">
        <span />
        <span />
        <span />
        <i />
      </div>
    </div>
  );
}
