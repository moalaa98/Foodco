export type Shape = { x: Float32Array; y: Float32Array; rgb: Float32Array };

/** Picks `count` random opaque pixels from an image drawn at its on-screen position. */
export function sampleImage(image: CanvasImageSource, rect: DOMRect, count: number): Shape {
  const w = Math.max(1, Math.round(rect.width));
  const h = Math.max(1, Math.round(rect.height));
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(image, 0, 0, w, h);
  const { data } = ctx.getImageData(0, 0, w, h);
  const solid: number[] = [];
  for (let i = 0; i < w * h; i++) if (data[i * 4 + 3] > 140) solid.push(i);

  const shape: Shape = { x: new Float32Array(count), y: new Float32Array(count), rgb: new Float32Array(count * 3) };
  for (let n = 0; n < count; n++) {
    const i = solid.length ? solid[(Math.random() * solid.length) | 0] : 0;
    shape.x[n] = rect.left + (i % w) + Math.random();
    shape.y[n] = rect.top + ((i / w) | 0) + Math.random();
    for (let c = 0; c < 3; c++) shape.rgb[n * 3 + c] = data[i * 4 + c] / 255;
  }
  return shape;
}

export function joinShapes(shapes: Shape[]): Shape {
  const count = shapes.reduce((n, s) => n + s.x.length, 0);
  const out: Shape = { x: new Float32Array(count), y: new Float32Array(count), rgb: new Float32Array(count * 3) };
  let at = 0;
  for (const s of shapes) {
    out.x.set(s.x, at); out.y.set(s.y, at); out.rgb.set(s.rgb, at * 3);
    at += s.x.length;
  }
  return out;
}

/** Orders points left to right, loosely, so a morph flows instead of crossing over itself. */
export function sortByX(s: Shape, looseness: number): Shape {
  const n = s.x.length;
  const keys = Float32Array.from(s.x, (x) => x + (Math.random() - 0.5) * looseness);
  const order = Uint32Array.from({ length: n }, (_, i) => i).sort((a, b) => keys[a] - keys[b]);
  const out: Shape = { x: new Float32Array(n), y: new Float32Array(n), rgb: new Float32Array(n * 3) };
  order.forEach((from, to) => {
    out.x[to] = s.x[from]; out.y[to] = s.y[from];
    out.rgb.set(s.rgb.subarray(from * 3, from * 3 + 3), to * 3);
  });
  return out;
}

const VERTEX = `
attribute vec2 a0, a1;
attribute vec3 c0, c1;
attribute vec4 seed;
uniform vec2 view;
uniform float progress, dpr, dot;
varying vec3 color;

float local(float p, float delay) {
  float t = clamp((p - delay * 0.38) / 0.62, 0.0, 1.0);
  return t * t * t * (t * (t * 6.0 - 15.0) + 10.0);
}

void main() {
  float p = local(progress, seed.x);
  float air = sin(p * 3.14159);
  float angle = seed.z * 6.28318;
  float reach = min(view.x, view.y) * (0.05 + 0.3 * seed.w * seed.w);

  vec2 pos = mix(a0, a1, p);
  // Burst away from the centre, then curl on the way to the next shape.
  vec2 away = normalize(a0 - view * 0.5 + 0.001) * air * reach * 0.7;
  vec2 curl = vec2(cos(angle + p * 3.4), sin(angle + p * 3.4)) * air * reach;
  pos += away + curl;

  color = mix(c0, c1, p);
  gl_Position = vec4(pos / view * vec2(2.0, -2.0) + vec2(-1.0, 1.0), 0.0, 1.0);
  gl_PointSize = dot * dpr * mix(1.0, 0.7 + seed.w * 1.1, air);
}`;

const FRAGMENT = `
precision mediump float;
varying vec3 color;
void main() {
  float d = length(gl_PointCoord - 0.5);
  float a = 1.0 - smoothstep(0.38, 0.5, d);
  gl_FragColor = vec4(color * a, a);
}`;

export type Particles = { draw: (progress: number) => void; destroy: () => void };

/** Returns null when WebGL is unavailable. The intro then cross-fades instead. */
export function createParticles(canvas: HTMLCanvasElement, shapes: [Shape, Shape], dot: number): Particles | null {
  const gl = canvas.getContext("webgl", { alpha: true, antialias: false, premultipliedAlpha: true });
  if (!gl) return null;
  const w = canvas.clientWidth, h = canvas.clientHeight;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);

  const program = gl.createProgram()!;
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.warn("Intro particles unavailable:", gl.getProgramInfoLog(program));
    return null;
  }
  gl.useProgram(program);

  const count = shapes[0].x.length;
  const bind = (name: string, data: Float32Array, size: number) => {
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    const at = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, size, gl.FLOAT, false, 0, 0);
  };
  shapes.forEach((s, i) => {
    const xy = new Float32Array(count * 2);
    for (let n = 0; n < count; n++) { xy[n * 2] = s.x[n]; xy[n * 2 + 1] = s.y[n]; }
    bind(`a${i}`, xy, 2);
    bind(`c${i}`, s.rgb, 3);
  });
  bind("seed", Float32Array.from({ length: count * 4 }, Math.random), 4);

  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const progress = uniform("progress");
  gl.uniform2f(uniform("view"), w, h);
  gl.uniform1f(uniform("dpr"), dpr);
  gl.uniform1f(uniform("dot"), dot);
  gl.viewport(0, 0, canvas.width, canvas.height);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.clearColor(0, 0, 0, 0);

  return {
    draw(p) {
      gl.uniform1f(progress, p);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.POINTS, 0, count);
    },
    destroy: () => gl.getExtension("WEBGL_lose_context")?.loseContext(),
  };
}
