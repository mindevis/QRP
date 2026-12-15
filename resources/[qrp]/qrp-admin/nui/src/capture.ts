const vertex = `
attribute vec2 a_position;
attribute vec2 a_texcoord;
varying vec2 v_texcoord;
void main() {
  gl_Position = vec4(a_position, 0.0, 1.0);
  v_texcoord = a_texcoord;
}`;

const fragment = `
precision mediump float;
varying vec2 v_texcoord;
uniform sampler2D u_texture;
void main() {
  gl_FragColor = texture2D(u_texture, vec2(v_texcoord.x, 1.0 - v_texcoord.y));
}`;

function shader(gl: WebGLRenderingContext, type: number, source: string) {
  const node = gl.createShader(type);
  if (!node) return null;
  gl.shaderSource(node, source);
  gl.compileShader(node);
  return node;
}

function gameTexture(gl: WebGLRenderingContext) {
  const texture = gl.createTexture();
  if (!texture) return null;
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255]));
  gl.texParameterf(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  gl.texParameterf(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
  gl.texParameterf(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameterf(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameterf(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.MIRRORED_REPEAT);
  gl.texParameterf(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
  gl.texParameterf(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return texture;
}

function nextFrame() {
  return new Promise((resolve) => requestAnimationFrame(() => resolve(undefined)));
}

function darkCrop(pixels: Uint8Array, width: number, x: number, y: number, side: number) {
  let sum = 0;
  let count = 0;
  const step = Math.max(1, Math.floor(side / 20));
  for (let py = y; py < y + side; py += step) {
    for (let px = x; px < x + side; px += step) {
      const index = (py * width + px) * 4;
      sum += pixels[index] + pixels[index + 1] + pixels[index + 2];
      count += 1;
    }
  }
  return count > 0 && sum / count < 18;
}

export async function captureFrame(rect: DOMRect): Promise<string> {
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl", { preserveDrawingBuffer: true, antialias: false });
  if (!gl) return "";
  const width = Math.max(1, Math.round(window.innerWidth));
  const height = Math.max(1, Math.round(window.innerHeight));
  canvas.width = width;
  canvas.height = height;
  const program = gl.createProgram();
  const vs = shader(gl, gl.VERTEX_SHADER, vertex);
  const fs = shader(gl, gl.FRAGMENT_SHADER, fragment);
  if (!program || !vs || !fs) return "";
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  gl.useProgram(program);
  const texture = gameTexture(gl);
  if (!texture) return "";
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([
    -1, -1, 0, 0,
    1, -1, 1, 0,
    -1, 1, 0, 1,
    1, 1, 1, 1,
  ]), gl.STATIC_DRAW);
  const stride = 16;
  const position = gl.getAttribLocation(program, "a_position");
  const texcoord = gl.getAttribLocation(program, "a_texcoord");
  gl.enableVertexAttribArray(position);
  gl.enableVertexAttribArray(texcoord);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, stride, 0);
  gl.vertexAttribPointer(texcoord, 2, gl.FLOAT, false, stride, 8);
  gl.viewport(0, 0, width, height);
  const side = Math.max(1, Math.round(Math.min(rect.width, rect.height)));
  const x = Math.max(0, Math.round(rect.left + (rect.width - side) / 2));
  const y = Math.max(0, Math.round(rect.top + (rect.height - side) / 2));
  const read = () => {
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    const pixels = new Uint8Array(width * height * 4);
    gl.readPixels(0, 0, width, height, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
    if (darkCrop(pixels, width, x, y, side)) return "";
    const shot = document.createElement("canvas");
    shot.width = 400;
    shot.height = 400;
    const context = shot.getContext("2d");
    if (!context) return "";
    const source = document.createElement("canvas");
    source.width = width;
    source.height = height;
    const bitmap = source.getContext("2d");
    if (!bitmap) return "";
    const image = bitmap.createImageData(width, height);
    image.data.set(pixels);
    bitmap.putImageData(image, 0, 0);
    context.drawImage(source, x, y, side, side, 0, 0, 400, 400);
    return shot.toDataURL("image/jpeg", 0.82);
  };
  let image = read();
  for (let attempt = 0; !image && attempt < 2; attempt += 1) {
    await nextFrame();
    image = read();
  }
  return image;
}
