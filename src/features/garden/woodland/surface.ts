import * as T from 'three'

/** Local-space grain stays attached to a carving when it turns or moves. */
export function carvedMaterial() {
  let state = 167
  const bytes = new Uint8Array(128 * 128)
  for (let i = 0; i < bytes.length; i++) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0
    bytes[i] = state >>> 24
  }
  const noise = new T.DataTexture(bytes, 128, 128, T.RedFormat)
  noise.wrapS = noise.wrapT = T.RepeatWrapping
  noise.magFilter = T.LinearFilter
  noise.minFilter = T.LinearMipmapLinearFilter
  noise.generateMipmaps = true
  noise.needsUpdate = true
  const material = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.86 })
  /** Seconds of wind so far; the world advances it every frame. */
  const wind = { value: 0 }
  /**
   * The land round the garden: flat over the garden itself, then curving away like the edge of a
   * small round world, so the far meadow and woods sink below a horizon with sky above them.
   * Far things also fade into the colour of the air, as distant hills do.
   */
  const land = {
    flatMin: { value: new T.Vector2(-1, -1) },
    flatMax: { value: new T.Vector2(1, 1) },
    bend: { value: 0.12 },
    haze: { value: new T.Color('#cfe6f2') },
    /** Haze starts this far from the camera (it sits 25 from the spot it looks at) and is thickest at hazeFar. */
    hazeNear: { value: 28 },
    hazeFar: { value: 39 },
    hazeMost: { value: 0.75 },
  }
  material.onBeforeCompile = (shader) => {
    shader.uniforms.carvingNoise = { value: noise }
    shader.uniforms.windTime = wind
    Object.assign(shader.uniforms, land)
    shader.vertexShader =
      'attribute float sway;\nattribute vec2 anchor;\nuniform float windTime;\nuniform vec2 flatMin;\nuniform vec2 flatMax;\nuniform float bend;\nvarying vec3 toyPos;\nvarying vec3 toyNormal;\nvarying float toyFar;\nvarying float toyDepth;\n' +
      shader.vertexShader
    shader.vertexShader = shader.vertexShader.replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
      toyPos=position; toyNormal=normal;
      // Wind: things that sway bend more the higher up they are, each with its own timing.
      float lean = sway * pow(clamp(position.y, 0.0, 2.4), 1.5);
      float gust = modelMatrix[3].x * 1.3 + modelMatrix[3].z * 0.9;
      transformed.x += lean * (sin(windTime * 1.7 + gust) * 0.034 + sin(windTime * 3.3 + gust * 2.0 + position.y * 2.5) * 0.011);
      transformed.z += lean * cos(windTime * 1.3 + gust) * 0.018;`,
    )
    shader.vertexShader = shader.vertexShader.replace(
      '#include <project_vertex>',
      `vec4 landPos = modelMatrix * vec4(transformed, 1.0);
      vec2 foot = (modelMatrix * vec4(anchor.x, 0.0, anchor.y, 1.0)).xz;
      vec2 outside = max(max(flatMin - foot, foot - flatMax), 0.0);
      toyFar = length(outside);
      landPos.y -= bend * toyFar * toyFar;
      vec4 mvPosition = viewMatrix * landPos;
      toyDepth = -mvPosition.z;
      gl_Position = projectionMatrix * mvPosition;`,
    )
    shader.fragmentShader =
      'uniform sampler2D carvingNoise;\nuniform vec3 haze;\nuniform float hazeNear;\nuniform float hazeFar;\nuniform float hazeMost;\nvarying vec3 toyPos;\nvarying vec3 toyNormal;\nvarying float toyFar;\nvarying float toyDepth;\n' +
      shader.fragmentShader
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <color_fragment>',
      `#include <color_fragment>
      vec3 norm = abs(normalize(toyNormal));
      vec2 uv = norm.y > .65 ? toyPos.xz : (norm.x > norm.z ? toyPos.zy : toyPos.xy);
      float fleck = texture2D(carvingNoise, uv*1.9).r-.5;
      float mottle = texture2D(carvingNoise, uv*.095).r-.5;
      float fibre = texture2D(carvingNoise, uv*vec2(.046,.49)).r-.5;
      diffuseColor.rgb *= 1.0 + .23*fleck + .15*mottle + .14*fibre;
    `,
    )
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <dithering_fragment>',
      `#include <dithering_fragment>
      gl_FragColor.rgb = mix(gl_FragColor.rgb, haze, hazeMost * max(smoothstep(hazeNear, hazeFar, toyDepth), 0.6 * smoothstep(4.0, 11.0, toyFar)) * step(0.001, toyFar));`,
    )
  }
  return { material, noise, wind, land }
}
