import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

type ThermalFieldProps = {
  reducedMotion: boolean;
};

const VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform vec2 uPointer;
  uniform float uScroll;
  varying float vElevation;
  varying vec2 vUv;

  float ridge(vec2 p) {
    float a = sin(p.x * 0.72 + uTime * 0.28) * cos(p.y * 0.64 - uTime * 0.22);
    float b = sin(p.x * 1.45 - p.y * 1.15 + uTime * 0.19) * 0.45;
    float c = cos(length(p - uPointer * 3.2) * 1.35 - uTime * 0.5) * 0.32;
    return a + b + c;
  }

  void main() {
    vUv = uv;
    vec3 pos = position;
    float elev = ridge(pos.xy * 0.55);
    pos.z += elev * 0.95;
    pos.y -= uScroll * 0.65;
    vElevation = elev;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform vec2 uPointer;
  varying float vElevation;
  varying vec2 vUv;

  void main() {
    float contour = abs(fract(vElevation * 6.5) - 0.5);
    float line = 1.0 - smoothstep(0.015, 0.065, contour);

    float heat = smoothstep(0.25, 1.25, vElevation);
    float distPointer = length(vUv - (uPointer * 0.5 + 0.5));
    float pointerGlow = smoothstep(0.45, 0.0, distPointer) * 0.38;

    vec3 ground = vec3(0.043, 0.047, 0.039);
    vec3 stoneLine = vec3(0.26, 0.25, 0.23);
    vec3 ember = vec3(0.941, 0.337, 0.169);

    vec3 lineColor = mix(stoneLine, ember, clamp(heat * 0.8 + pointerGlow, 0.0, 1.0));
    vec3 color = mix(ground, lineColor, line * (0.38 + heat * 0.42 + pointerGlow));

    float vignette = smoothstep(0.92, 0.18, length(vUv - 0.5));
    color = mix(ground, color, vignette);

    gl_FragColor = vec4(color, 1.0);
  }
`;

export default function ThermalField({ reducedMotion }: ThermalFieldProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: 'high-performance',
        alpha: false,
      });
    } catch {
      setFallback(true);
      return;
    }

    const gl = renderer.getContext();
    const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
    const gpuName = debugInfo
      ? String(gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL))
      : '';
    const isSoftware = /swiftshader|llvmpipe|softpipe|software/i.test(gpuName);

    renderer.setPixelRatio(isSoftware ? 1 : Math.min(window.devicePixelRatio, 1.75));
    renderer.setSize(host.clientWidth, host.clientHeight);
    renderer.setClearColor(0x0b0c0a, 1);
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      42,
      host.clientWidth / Math.max(host.clientHeight, 1),
      0.1,
      50,
    );
    camera.position.set(0, -1.35, 7.2);
    camera.lookAt(0, 0.2, 0);

    const segsX = isSoftware ? 48 : 88;
    const segsY = isSoftware ? 32 : 56;
    const geometry = new THREE.PlaneGeometry(18, 12, segsX, segsY);

    const uniforms = {
      uTime: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uScroll: { value: 0 },
    };

    const material = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      uniforms,
    });

    const mesh = new THREE.Mesh(geometry, material);
    mesh.rotation.x = -0.68;
    scene.add(mesh);

    const targetPointer = new THREE.Vector2(0, 0);

    const onPointerMove = (e: PointerEvent) => {
      if (reducedMotion) return;
      targetPointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      targetPointer.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };

    const onScroll = () => {
      const ratio = Math.min(window.scrollY / Math.max(window.innerHeight, 1), 1.5);
      uniforms.uScroll.value = ratio;
    };

    const onResize = () => {
      if (!host || !renderer) return;
      const w = host.clientWidth;
      const h = Math.max(host.clientHeight, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);

    let rafId = 0;
    const clock = new THREE.Clock();

    const renderFrame = () => {
      if (!renderer) return;
      if (!reducedMotion) {
        uniforms.uTime.value = clock.getElapsedTime();
        uniforms.uPointer.value.lerp(targetPointer, 0.06);
      }
      renderer.render(scene, camera);
      if (!reducedMotion) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    renderFrame();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      geometry.dispose();
      material.dispose();
      renderer?.dispose();
      if (renderer?.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, [reducedMotion]);

  return (
    <div ref={hostRef} className="hero-webgl" aria-hidden="true">
      {fallback ? <div className="hero-webgl-fallback" /> : null}
    </div>
  );
}
