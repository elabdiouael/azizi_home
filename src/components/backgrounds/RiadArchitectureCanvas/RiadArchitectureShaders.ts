import * as THREE from "three";

export type SunbeamShaderMaterial = THREE.ShaderMaterial;

/**
 * Custom GLSL volumetric Marrakech sunbeam light-shaft shader.
 * Renders soft diagonal clerestory light beams with animated fBM dust shimmer
 * and view-angle Fresnel feathering at 60+ FPS.
 */
export function createVolumetricSunbeamMaterial(): SunbeamShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uSunShift: { value: 0 },
      uColorTop: { value: new THREE.Color(0xfff4da) },
      uColorBottom: { value: new THREE.Color(0xe6be8a) },
      uOpacity: { value: 0.3 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vWorldNormal;
      varying vec3 vWorldPos;

      void main() {
        vUv = uv;
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldPos = worldPos.xyz;
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uSunShift;
      uniform vec3 uColorTop;
      uniform vec3 uColorBottom;
      uniform float uOpacity;

      varying vec2 vUv;
      varying vec3 vWorldNormal;
      varying vec3 vWorldPos;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }

      void main() {
        // Horizontal Gaussian beam falloff (soft edges, bright sunlit core)
        float core = exp(-pow((vUv.x - 0.5) * 3.1, 2.0));
        // Vertical attenuation from upper clerestory arch down toward travertine floor
        float vertical = smoothstep(0.0, 0.34, vUv.y) * smoothstep(1.0, 0.52, vUv.y);

        // Animated atmospheric dust streaks inside the shaft
        float streakA = noise(vec2(vUv.x * 7.0 + uSunShift, vUv.y * 2.4 - uTime * 0.08));
        float streakB = noise(vec2(vUv.x * 13.0 - uSunShift * 0.5, vUv.y * 4.5 - uTime * 0.14));
        float shimmer = 0.68 + (streakA * 0.22 + streakB * 0.14);

        // Soft grazing fade so planes never show hard edges when camera pans
        vec3 viewDir = normalize(cameraPosition - vWorldPos);
        float facing = abs(dot(normalize(vWorldNormal), viewDir));
        float angleSoft = smoothstep(0.08, 0.65, facing);

        vec3 col = mix(uColorBottom, uColorTop, vUv.y);
        float alpha = core * vertical * shimmer * angleSoft * uOpacity;
        if (alpha < 0.003) discard;

        gl_FragColor = vec4(col, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
  });
}

export type CourtyardWaterUniforms = {
  uTime: { value: number };
  uPointer: { value: THREE.Vector2 };
};

/**
 * Extends a physical water-basin material via onBeforeCompile so it retains
 * full RoomEnvironment PBR reflections while adding animated sunlit riad caustics.
 */
export function attachCourtyardWaterCaustics(
  material: THREE.MeshPhysicalMaterial,
): CourtyardWaterUniforms {
  const uniforms: CourtyardWaterUniforms = {
    uTime: { value: 0 },
    uPointer: { value: new THREE.Vector2(0, 0) },
  };

  material.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = uniforms.uTime;
    shader.uniforms.uPointer = uniforms.uPointer;

    shader.vertexShader = shader.vertexShader
      .replace(
        "#include <common>",
        `#include <common>
        varying vec3 vWaterWorldPos;`,
      )
      .replace(
        "#include <worldpos_vertex>",
        `#include <worldpos_vertex>
        vWaterWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;`,
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
        uniform float uTime;
        uniform vec2 uPointer;
        varying vec3 vWaterWorldPos;

        float causticPattern(vec2 p, float t) {
          vec2 p1 = p * 1.45 + vec2(t * 0.18, -t * 0.14);
          vec2 p2 = p * 2.15 + vec2(-t * 0.15, t * 0.21);
          float w1 = sin(p1.x + sin(p1.y * 1.3 + t * 0.4));
          float w2 = cos(p2.y + cos(p2.x * 1.2 - t * 0.35));
          return pow(clamp(0.5 + 0.5 * (w1 * w2), 0.0, 1.0), 3.0);
        }`,
      )
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
        vec2 cUv = vWaterWorldPos.xz * 0.65 + uPointer * 0.16;
        float cVal = causticPattern(cUv, uTime);
        float pointerDist = length(vWaterWorldPos.xz * 0.18 - vec2(uPointer.x * 0.4, uPointer.y * 0.6));
        float ripple = sin(pointerDist * 14.0 - uTime * 2.4) * exp(-pointerDist * 1.4) * 0.04;
        vec3 warmCaustic = vec3(1.0, 0.94, 0.82) * (cVal * 0.16 + max(0.0, ripple));
        diffuseColor.rgb += warmCaustic;`,
      );
  };

  material.customProgramCacheKey = () => "riad-courtyard-water-caustics-v1";
  return uniforms;
}
