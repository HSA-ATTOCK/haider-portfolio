"use client";

import { useEffect, useRef } from "react";
import { glowPoints, mountStage, neon } from "./stage";

const vertexShader = `
uniform float time, ripple;
uniform vec2 mouse;
varying vec3 vNormalView, vView;

float bump(vec3 p) {
  float a = .13 * sin(p.x * 2.6 + time) * sin(p.y * 2.2 - time * .8)
          + .10 * sin(p.z * 3. + time * 1.2 + p.x * 1.5)
          + .05 * sin(p.y * 6. + time * 1.6);
  a += .22 * max(0., dot(p, normalize(vec3(mouse, .8)))) * length(mouse);
  return a + .16 * sin((p.y - ripple * 2.) * 9.) * exp(-ripple * 1.8);
}

void main() {
  vec3 p = normalize(position);
  vec3 a = normalize(cross(p, abs(p.y) > .9 ? vec3(1, 0, 0) : vec3(0, 1, 0)));
  vec3 b = cross(p, a);
  vec3 q = p * (1. + bump(p));
  vec3 A = normalize(p + a * .02); A *= 1. + bump(A);
  vec3 B = normalize(p + b * .02); B *= 1. + bump(B);
  vec3 n = normalize(cross(A - q, B - q));
  if (dot(n, p) < 0.) n = -n;
  vNormalView = normalize(normalMatrix * n);
  vec4 view = modelViewMatrix * vec4(q, 1.);
  vView = normalize(-view.xyz);
  gl_Position = projectionMatrix * view;
}`;

const fragmentShader = `
uniform float time;
varying vec3 vNormalView, vView;

void main() {
  vec3 n = normalize(vNormalView);
  vec3 r = reflect(-vView, n);
  float rim = pow(1. - max(dot(n, vView), 0.), 2.2);
  float y = r.y + .18 * sin(r.x * 4. + time * .6);
  vec3 cyan = vec3(.13, .91, .96), violet = vec3(.55, .36, .96), magenta = vec3(1., .18, .82);
  vec3 c = mix(vec3(.015, .02, .06), vec3(.07, .1, .28), smoothstep(-.9, .2, y));
  c += cyan * smoothstep(.12, .3, y) * (1. - smoothstep(.34, .62, y));
  c += magenta * smoothstep(-.62, -.42, y) * (1. - smoothstep(-.36, -.1, y)) * .85;
  c += violet * smoothstep(.2, .9, r.x) * .7;
  c += vec3(1.) * smoothstep(.82, .95, y);
  c += mix(violet, cyan, n.x * .5 + .5) * rim * .9;
  gl_FragColor = vec4(c, 1.);
}`;

const clamp = (v: number) => Math.max(-1, Math.min(1, v));

/** Liquid metal that bends toward the mouse and ripples when clicked. */
export default function LiquidOrb() {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let ripple = 9; // seconds since the last click
    const onClick = () => {
      ripple = 0;
    };
    el.addEventListener("click", onClick);

    const unmount = mountStage(el, ({ THREE, scene, camera, pointer, small }) => {
      camera.fov = 50;
      camera.position.z = 4.4;
      camera.updateProjectionMatrix();

      const uniforms = {
        time: { value: 0 },
        ripple: { value: ripple },
        mouse: { value: new THREE.Vector2() },
      };
      const orb = new THREE.Mesh(
        new THREE.IcosahedronGeometry(1, small ? 22 : 34),
        new THREE.ShaderMaterial({ uniforms, vertexShader, fragmentShader })
      );
      scene.add(orb);

      const n = 260;
      const position = new Float32Array(n * 3);
      const color = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2;
        const r = 1.6 + Math.random() * 1.3;
        position.set(
          [Math.cos(a) * r, (Math.random() - 0.5) * 0.25, Math.sin(a) * r],
          i * 3
        );
        const c = neon(THREE, Math.random());
        color.set([c.r, c.g, c.b], i * 3);
      }
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute("position", new THREE.BufferAttribute(position, 3));
      geometry.setAttribute("color", new THREE.BufferAttribute(color, 3));
      const dust = glowPoints(THREE, geometry, 0.05);
      dust.rotation.x = 0.35;
      scene.add(dust);

      const aim = new THREE.Vector2();
      return (t, dt) => {
        ripple += dt;
        uniforms.time.value = t;
        uniforms.ripple.value = ripple;
        aim.set(clamp(pointer.x), -clamp(pointer.y));
        uniforms.mouse.value.lerp(aim, 0.06);

        const wide = window.innerWidth >= 768;
        const scale = wide
          ? Math.min(1.1, camera.aspect * 0.8)
          : Math.min(0.8, camera.aspect * 1.25);
        const x = wide ? camera.aspect * 0.78 : 0;
        for (const part of [orb, dust]) {
          part.position.set(x, wide ? 0 : 0.7, 0);
          part.scale.setScalar(scale);
        }
        dust.rotation.y = t * 0.25;
        dust.rotation.z = 0.2 + uniforms.mouse.value.x * 0.2;
      };
    });

    return () => {
      el.removeEventListener("click", onClick);
      unmount();
    };
  }, []);

  return <div ref={host} aria-hidden className="absolute inset-0 cursor-pointer" />;
}
