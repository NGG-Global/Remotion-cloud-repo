/**
 * The few WebGL2 calls the visualizer needs: fullscreen-triangle programs,
 * render targets and small data textures. No scene graph, no dependencies.
 */

const VERTEX = `#version 300 es
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

export type UniformValue = number | number[] | Float32Array | WebGLTexture;

export type Program = {
  /** Draw a fullscreen triangle into the bound target. */
  draw: (uniforms: Record<string, UniformValue>) => void;
};

export type Target = {
  framebuffer: WebGLFramebuffer;
  texture: WebGLTexture;
  width: number;
  height: number;
};

const compile = (gl: WebGL2RenderingContext, type: number, source: string) => {
  const shader = gl.createShader(type);
  if (!shader) throw new Error("Could not create a shader");
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(shader) ?? "";
    const numbered = source
      .split("\n")
      .map((line, i) => `${i + 1}: ${line}`)
      .join("\n");
    throw new Error(`Shader failed to compile:\n${log}\n${numbered}`);
  }
  return shader;
};

export const createProgram = (
  gl: WebGL2RenderingContext,
  fragment: string,
): Program => {
  const program = gl.createProgram();
  if (!program) throw new Error("Could not create a program");
  gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, VERTEX));
  gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, fragment));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(`Program failed to link: ${gl.getProgramInfoLog(program)}`);
  }

  type Slot = { location: WebGLUniformLocation; type: number; size: number };
  const slots: Record<string, Slot> = {};
  const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS) as number;
  for (let i = 0; i < count; i++) {
    const info = gl.getActiveUniform(program, i);
    if (!info) continue;
    const name = info.name.replace(/\[0\]$/, "");
    const location = gl.getUniformLocation(program, info.name);
    if (location) slots[name] = { location, type: info.type, size: info.size };
  }

  const vao = gl.createVertexArray();

  return {
    draw: (uniforms) => {
      gl.useProgram(program);
      let unit = 0;
      for (const name of Object.keys(slots)) {
        const slot = slots[name];
        const value = uniforms[name];
        if (value === undefined) {
          throw new Error(`No value for uniform ${name}`);
        }
        if (slot.type === gl.SAMPLER_2D) {
          gl.activeTexture(gl.TEXTURE0 + unit);
          gl.bindTexture(gl.TEXTURE_2D, value as WebGLTexture);
          gl.uniform1i(slot.location, unit);
          unit++;
          continue;
        }
        const list = typeof value === "number" ? [value] : (value as number[]);
        switch (slot.type) {
          case gl.FLOAT:
            gl.uniform1fv(slot.location, list);
            break;
          case gl.FLOAT_VEC2:
            gl.uniform2fv(slot.location, list);
            break;
          case gl.FLOAT_VEC3:
            gl.uniform3fv(slot.location, list);
            break;
          case gl.FLOAT_VEC4:
            gl.uniform4fv(slot.location, list);
            break;
          default:
            throw new Error(`Unsupported uniform type for ${name}`);
        }
      }
      gl.bindVertexArray(vao);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
};

export const createTarget = (
  gl: WebGL2RenderingContext,
  width: number,
  height: number,
  float: boolean,
): Target => {
  const texture = gl.createTexture();
  const framebuffer = gl.createFramebuffer();
  if (!texture || !framebuffer) throw new Error("Could not create a target");
  gl.bindTexture(gl.TEXTURE_2D, texture);
  if (float) {
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA16F, width, height);
  } else {
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, width, height);
  }
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
  gl.framebufferTexture2D(
    gl.FRAMEBUFFER,
    gl.COLOR_ATTACHMENT0,
    gl.TEXTURE_2D,
    texture,
    0,
  );
  if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
    throw new Error("Render target is incomplete");
  }
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  return { framebuffer, texture, width, height };
};

export const bindTarget = (
  gl: WebGL2RenderingContext,
  target: Target | null,
  width: number,
  height: number,
) => {
  gl.bindFramebuffer(gl.FRAMEBUFFER, target ? target.framebuffer : null);
  gl.viewport(
    0,
    0,
    target ? target.width : width,
    target ? target.height : height,
  );
};

/** A single-channel byte texture that is rewritten every frame. */
export type DataTexture = {
  texture: WebGLTexture;
  write: (bytes: Uint8Array) => void;
};

export const createDataTexture = (
  gl: WebGL2RenderingContext,
  width: number,
  height: number,
): DataTexture => {
  const texture = gl.createTexture();
  if (!texture) throw new Error("Could not create a data texture");
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.R8, width, height);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return {
    texture,
    write: (bytes) => {
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
      gl.texSubImage2D(
        gl.TEXTURE_2D,
        0,
        0,
        0,
        width,
        height,
        gl.RED,
        gl.UNSIGNED_BYTE,
        bytes,
      );
    },
  };
};
