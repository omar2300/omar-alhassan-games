// A single full-screen triangle draws the light field behind the photographic gallery.
const vertex = `
attribute vec2 point;
void main() { gl_Position = vec4(point, 0.0, 1.0); }
`;

const fragment = `
precision mediump float;
uniform vec2 resolution;
uniform vec2 pointer;
uniform float moment;
uniform float travel;
uniform float sweep;

void main() {
  vec2 uv = gl_FragCoord.xy / resolution;
  vec2 p = (uv - vec2(.65, .49)) * vec2(resolution.x / resolution.y, 1.);
  p -= pointer * vec2(.024, .012);
  float phase = moment * .17 + sweep * .24;
  float bend = .11 * sin(2.2 * p.x + phase) + .21 * p.x - .10 - travel * .13;
  float wave = p.y - bend;
  float edgeA = abs(wave);
  float edgeB = abs(wave + .038 + .018 * sin(5. * p.x - phase));
  float edgeC = abs(wave - .17 + .14 * cos(1.7 * p.x - phase));
  vec3 violet = vec3(.51, .15, .95);
  vec3 gold = vec3(1., .57, .15);
  vec3 light = violet * (.19 * exp(-edgeA * 8.) + .49 * exp(-edgeA * 210.));
  light += gold * (.055 * exp(-edgeB * 12.) + .37 * exp(-edgeB * 360.));
  light += vec3(.67,.31,1.) * .16 * exp(-edgeC * 230.);
  float floorMask = clamp((-p.y - .17) * 2.8, 0., 1.);
  float z = 1. / max(.09, .12 - p.y);
  vec2 grid = vec2(p.x * z * 3.4, z * 1.45 - moment * .12 - travel);
  vec2 lines = abs(fract(grid + .5) - .5);
  float floorLine = max(1. - smoothstep(.003,.019,lines.x), 1. - smoothstep(.004,.023,lines.y));
  light += violet * (.105 * floorLine * floorMask);
  float halo = exp(-3.1 * length((p - vec2(.12,.19)) * vec2(.92,1.22)));
  light += vec3(.21,.045,.36) * halo;
  gl_FragColor = vec4(light, 1.);
}
`;

export function lightField(canvas) {
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, depth: false, powerPreference: 'low-power' });
  if (!gl) return null;
  const shader = (type, source) => {
    const handle = gl.createShader(type);
    gl.shaderSource(handle, source);
    gl.compileShader(handle);
    if (!gl.getShaderParameter(handle, gl.COMPILE_STATUS)) { gl.deleteShader(handle); return null; }
    return handle;
  };
  const vs = shader(gl.VERTEX_SHADER, vertex), fs = shader(gl.FRAGMENT_SHADER, fragment);
  if (!vs || !fs) return null;
  const program = gl.createProgram();
  gl.attachShader(program, vs); gl.attachShader(program, fs); gl.linkProgram(program);
  gl.deleteShader(vs); gl.deleteShader(fs);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 3,-1, -1,3]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, 'point');
  gl.enableVertexAttribArray(position); gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
  const u = Object.fromEntries(['resolution','pointer','moment','travel','sweep'].map(key => [key, gl.getUniformLocation(program, key)]));
  function resize() {
    const scale = Math.min(1.2, devicePixelRatio || 1, 1500 / Math.max(1, canvas.clientWidth));
    canvas.width = Math.max(1, Math.round(canvas.clientWidth * scale));
    canvas.height = Math.max(1, Math.round(canvas.clientHeight * scale));
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(u.resolution, canvas.width, canvas.height);
  }
  const observer = new ResizeObserver(resize);
  observer.observe(canvas); resize();
  canvas.dataset.ready = 'true';
  return (time, x, y, travel, sweep) => {
    gl.uniform1f(u.moment, time); gl.uniform2f(u.pointer, x, y); gl.uniform1f(u.travel, travel); gl.uniform1f(u.sweep, sweep);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}
