/**
 * A wall of tiles in raw WebGL2: one instanced slab, two painted faces each, laid on the page's own
 * grid. Tiles turn over on a schedule; nothing is drawn while nothing moves.
 */
import { createRandom } from '../../lib/random';
import { DAY, NIGHT, type Glazes } from '../../lib/tile/svg';
import type { Motif } from '../../lib/tile/motif';
import { motionPaused, onMotionChange } from '../motion';
import { paintMotif } from './motif-texture';
import { FRAG, SHADOW_FRAG, SHADOW_VERT, VERT } from './shaders';

export const KIND = { plain: 0, motif: 1, board: 2, photo: 3, painted: 4 } as const;

/** What one side of a tile shows: a kind, a texture slot, and its place in the picture. */
export type Face = readonly [kind: number, slot: number, x: number, y: number];
export const motifFace = (slot = 0): Face => [KIND.motif, slot, 0, 0];
export const boardFace = (col: number, row: number): Face => [KIND.board, 0, col, row];
export const PLAIN: Face = [KIND.plain, 0, 0, 0];
/** Ground, then the motif's three inks, as hex. */
export type Palette = readonly [string, string, string, string];

export interface Grid {
  cols: number;
  rows: number;
  tile: number;
  /** Where cell (0, 0) starts in the canvas, in CSS pixels. */
  x: number;
  y: number;
  width: number;
  height: number;
}

const MOTIF = 512;
export const MOTIFS = 5;
const FLOATS = 14; // cell 2, pose 4, front 4, back 4
const TURN = 1150;
const MAX_PIXELS = 5_200_000;

const easeTurn = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

interface Tile {
  col: number;
  row: number;
  seed: number;
  axis: 0 | 1;
  angle: number;
  /** The side facing the room: 0 front, 1 back. */
  up: 0 | 1;
  sides: [Face, Face];
  /** A turn under way. */
  from: number;
  to: number;
  start: number;
  span: number;
  moving: boolean;
  /** The next turn, if one is waiting. */
  next: { face: Face; at: number; axis: 0 | 1; sign: 1 | -1 } | null;
}

function compile(gl: WebGL2RenderingContext, vert: string, frag: string) {
  const program = gl.createProgram()!;
  for (const [type, source] of [[gl.VERTEX_SHADER, vert], [gl.FRAGMENT_SHADER, frag]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const log = [gl.getProgramInfoLog(program), ...gl.getAttachedShaders(program)!.map((s) => gl.getShaderInfoLog(s))].join('\n');
    throw new Error(`Wall shader: ${log}`);
  }
  const at = new Map<string, WebGLUniformLocation | null>();
  return { program, u: (name: string) => (at.has(name) ? at.get(name)! : (at.set(name, gl.getUniformLocation(program, name)), at.get(name)!)) };
}

/** A unit box, front face first: position and normal for 36 vertices. */
function box() {
  const out: number[] = [];
  const quad = (o: number[], a: number[], b: number[], n: number[]) => {
    for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) {
      out.push(...o.map((v, k) => v + (a[k] * i + b[k] * j) / 2), ...n);
    }
  };
  quad([0, 0, 0.5], [1, 0, 0], [0, 1, 0], [0, 0, 1]);
  quad([0, 0, -0.5], [1, 0, 0], [0, 1, 0], [0, 0, -1]);
  quad([0.5, 0, 0], [0, 1, 0], [0, 0, 1], [1, 0, 0]);
  quad([-0.5, 0, 0], [0, 1, 0], [0, 0, 1], [-1, 0, 0]);
  quad([0, 0.5, 0], [1, 0, 0], [0, 0, 1], [0, 1, 0]);
  quad([0, -0.5, 0], [1, 0, 0], [0, 0, 1], [0, -1, 0]);
  return new Float32Array(out);
}

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);

export interface WallOptions {
  /** Grout between tiles, in CSS pixels. */
  gap?: number;
  gloss?: number;
  /** Colour behind the tiles; transparent lets the page show through. */
  bed?: 'grout' | 'none';
  /** Stays in the dark whatever the page's light: a wall on the circuit ground. */
  dark?: boolean;
}

export class Wall {
  readonly gl: WebGL2RenderingContext;
  grid: Grid = { cols: 0, rows: 0, tile: 1, x: 0, y: 0, width: 1, height: 1 };
  tiles: Tile[] = [];
  /** The pointer's light, in canvas pixels. */
  readonly lamp = { x: 0, y: 0, on: 0, tx: 0, ty: 0, ton: 0 };
  /** Runs before each drawn frame; return true to keep drawing. */
  onFrame: ((now: number) => boolean) | null = null;

  private readonly tile;
  private readonly shadow;
  private readonly vao: WebGLVertexArrayObject;
  private readonly instances: WebGLBuffer;
  private data = new Float32Array(0);
  private readonly textures: Record<string, WebGLTexture> = {};
  private readonly images = new Float32Array(16).fill(1);
  private readonly anchors = new Float32Array(4).fill(0.5);
  private boardGrid = [1, 1];
  private night = 0;
  private nightTarget = 0;
  private visible = false;
  private frame = 0;
  private last = 0;
  private clock = 0;
  private dirty = true;
  private echo: ReturnType<typeof setTimeout> | undefined;
  private lost = false;
  private readonly gap: number;
  private readonly gloss: number;
  private readonly bed: 'grout' | 'none';
  /** Its own glazes for slots 0 and 1, instead of the site's day and night. */
  private readonly palettes: (Palette | null)[] = [null, null];

  constructor(readonly canvas: HTMLCanvasElement, { gap = 2, gloss = 1, bed = 'grout', dark = false }: WallOptions = {}) {
    const gl = canvas.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'low-power' });
    if (!gl) throw new Error('No WebGL2');
    this.gl = gl;
    this.gap = gap;
    this.gloss = gloss;
    this.bed = bed;
    this.tile = compile(gl, VERT, FRAG);
    this.shadow = compile(gl, SHADOW_VERT, SHADOW_FRAG);

    this.vao = gl.createVertexArray()!;
    gl.bindVertexArray(this.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, box(), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12);
    this.instances = gl.createBuffer()!;
    gl.bindBuffer(gl.ARRAY_BUFFER, this.instances);
    [[2, 2, 0], [3, 4, 2], [4, 4, 6], [5, 4, 10]].forEach(([slot, size, offset]) => {
      gl.enableVertexAttribArray(slot);
      gl.vertexAttribPointer(slot, size, gl.FLOAT, false, FLOATS * 4, offset * 4);
      gl.vertexAttribDivisor(slot, 1);
    });

    gl.useProgram(this.tile.program);
    gl.uniform1i(this.tile.u('uMotifs'), 0);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, gl.createTexture());
    gl.texStorage3D(gl.TEXTURE_2D_ARRAY, Math.log2(MOTIF) + 1, gl.RGBA8, MOTIF, MOTIF, MOTIFS);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    this.sharpen(gl.TEXTURE_2D_ARRAY);
    ['uBoard', 'uImg0', 'uImg1', 'uImg2', 'uImg3'].forEach((name, i) => {
      gl.uniform1i(this.tile.u(name), i + 1);
      gl.activeTexture(gl.TEXTURE1 + i);
      const texture = gl.createTexture()!;
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255]));
      this.textures[name] = texture;
    });

    canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      this.lost = true;
      canvas.dataset.lost = '';
      cancelAnimationFrame(this.frame);
      this.frame = 0;
    });

    // The last entry is the news: after a busy moment (this very constructor) several arrive together.
    new IntersectionObserver((entries) => {
      this.visible = entries.at(-1)!.isIntersecting;
      if (this.visible) this.touch();
    }, { rootMargin: '80px' }).observe(canvas);
    document.addEventListener('visibilitychange', () => this.wake());
    onMotionChange(() => this.wake());
    this.setNight(dark || document.documentElement.dataset.light === 'night', true);
    if (!dark) addEventListener('vivia:light', () => this.setNight(document.documentElement.dataset.light === 'night'));
  }

  // ── Textures ──────────────────────────────────────────────────────────────

  private upload(name: string, unit: number, source: TexImageSource) {
    const { gl } = this;
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, this.textures[name]);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    this.sharpen(gl.TEXTURE_2D);
    this.touch();
  }

  /** Tiles are seen at a slant while they turn. */
  private sharpen(target: number) {
    const aniso = this.gl.getExtension('EXT_texture_filter_anisotropic');
    if (aniso) this.gl.texParameterf(target, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 4);
  }

  /** Put a painting in one of the wall's MOTIFS slots. */
  setMotif(slot: number, motif: Motif) {
    const { gl } = this;
    gl.activeTexture(gl.TEXTURE0);
    gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, slot, MOTIF, MOTIF, 1, gl.RGBA, gl.UNSIGNED_BYTE, paintMotif(motif, MOTIF));
    gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
    this.touch();
  }

  /** Glaze the tiles of slot 0 or 1 in their own colours. */
  setPalette(slot: 0 | 1, palette: Palette | null) {
    this.palettes[slot] = palette;
    this.touch();
  }

  setBoard(source: TexImageSource, cols: number, rows: number) {
    this.boardGrid = [cols, rows];
    this.upload('uBoard', 1, source);
  }

  /** A picture spread over cols × rows tiles, cropped to fill them like `object-fit: cover`. `anchor`: 0 keeps its left side, 1 its right. */
  setImage(slot: number, source: TexImageSource, cols: number, rows: number, aspect: number, anchor = 0.5) {
    this.anchors[slot] = anchor;
    const wall = cols / rows;
    this.images.set([cols, rows, aspect > wall ? wall / aspect : 1, aspect > wall ? 1 : aspect / wall], slot * 4);
    this.upload(`uImg${slot}`, 2 + slot, source);
  }

  // ── Tiles ─────────────────────────────────────────────────────────────────

  /** (Re)lay the wall. `face` decides what each tile starts with; `edge` starts them on edge, unseen. */
  lay(grid: Grid, face: (col: number, row: number) => Face | null, edge = false) {
    this.grid = grid;
    const { canvas, gl } = this;
    const dpr = Math.min(devicePixelRatio || 1, 2, Math.sqrt(MAX_PIXELS / (grid.width * grid.height)));
    canvas.width = Math.round(grid.width * dpr);
    canvas.height = Math.round(grid.height * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);

    const random = createRandom(7);
    this.tiles = [];
    for (let row = 0; row < grid.rows; row++) {
      for (let col = 0; col < grid.cols; col++) {
        const seed = random();
        const f = face(col, row);
        if (!f) continue;
        this.tiles.push({
          col, row, seed, axis: 0, angle: edge ? -Math.PI / 2 : 0, up: 0, sides: [f, PLAIN],
          from: edge ? -Math.PI / 2 : 0, to: 0, start: 0, span: TURN, moving: false, next: null,
        });
      }
    }
    this.data = new Float32Array(this.tiles.length * FLOATS);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.instances);
    gl.bufferData(gl.ARRAY_BUFFER, this.data.byteLength, gl.DYNAMIC_DRAW);
    this.touch();
  }

  /** Swing a tile laid on edge into place. */
  settle(tile: Tile, delay: number, axis: 0 | 1 = 0) {
    tile.axis = axis;
    tile.from = tile.angle;
    tile.to = 0;
    tile.start = performance.now() + delay;
    tile.span = TURN * 0.9;
    tile.moving = true;
    this.wake();
  }

  /** Turn a tile over to show `face`. A tile already turning takes the new face next. */
  turn(tile: Tile, face: Face, delay = 0, axis: 0 | 1 = 0, sign: 1 | -1 = 1) {
    tile.next = { face, at: performance.now() + delay, axis, sign };
    this.wake();
  }

  /** Turn without any motion. */
  swap(tile: Tile, face: Face) {
    tile.sides[tile.up] = face;
    tile.next = null;
    this.touch();
  }

  showing = (tile: Tile) => tile.next?.face ?? tile.sides[tile.up];

  at(col: number, row: number) {
    return this.tiles.find((t) => t.col === col && t.row === row);
  }

  cellAt(x: number, y: number) {
    const { x: ox, y: oy, tile } = this.grid;
    return { col: Math.floor((x - ox) / tile), row: Math.floor((y - oy) / tile) };
  }

  // ── Drawing ───────────────────────────────────────────────────────────────

  setNight(on: boolean, now = false) {
    this.nightTarget = on ? 1 : 0;
    if (now || motionPaused()) this.night = this.nightTarget;
    this.touch();
  }

  /** Something changed: draw at least one more frame. */
  touch() {
    this.dirty = true;
    this.wake();
  }

  wake() {
    if (this.frame || this.lost || !this.visible || document.hidden) return;
    this.last = performance.now();
    this.frame = requestAnimationFrame(this.tick);
  }

  private tick = (now: number) => {
    this.frame = 0;
    const dt = Math.min(64, now - this.last);
    this.last = now;
    const still = motionPaused();
    let live = this.step(now, still);

    const lamp = this.lamp;
    const k = 1 - Math.exp(-dt / 140);
    lamp.x += (lamp.tx - lamp.x) * k;
    lamp.y += (lamp.ty - lamp.y) * k;
    lamp.on += ((still ? 0 : lamp.ton) - lamp.on) * k;
    if (Math.abs(lamp.tx - lamp.x) + Math.abs(lamp.ty - lamp.y) > 0.5 || Math.abs(lamp.ton - lamp.on) > 0.01) live = true;
    if (this.night !== this.nightTarget) {
      const step = dt / 900;
      this.night = this.night < this.nightTarget ? Math.min(this.nightTarget, this.night + step) : Math.max(this.nightTarget, this.night - step);
      live = true;
    }
    // Only a wall with its circuit showing has signals to animate.
    if (!still && this.tiles.some((t) => t.sides[t.up][0] === KIND.board || (t.moving && t.sides[1 - t.up][0] === KIND.board))) {
      this.clock += dt / 1000;
      live = true;
    }
    if (this.onFrame?.(now)) live = true;
    if (live || this.dirty) {
      this.draw();
      // The last frame is drawn again a moment later. Chromium has been seen to keep a wall's first frame
      // with only the grout in it, and a wall at rest would never send another.
      clearTimeout(this.echo);
      if (!live) this.echo = setTimeout(() => this.visible && !this.lost && this.draw(), 400);
    }
    this.dirty = false;
    if (live && this.visible && !document.hidden) this.frame = requestAnimationFrame(this.tick);
  };

  private step(now: number, still: boolean) {
    let live = false;
    for (const t of this.tiles) {
      if (!t.moving && t.next && (still || now >= t.next.at)) {
        const { face, axis, sign } = t.next;
        t.next = null;
        const hidden = (1 - t.up) as 0 | 1;
        const current = t.sides[t.up];
        if (current.every((v, i) => v === face[i])) continue;
        t.sides[hidden] = face;
        // At rest the angle is a whole half-turn, so the axis can change freely between turns.
        t.axis = axis;
        t.angle = t.up * Math.PI;
        t.from = t.angle;
        t.to = t.angle + Math.PI * sign;
        t.up = hidden;
        t.start = now;
        t.span = TURN;
        t.moving = true;
      }
      if (t.moving) {
        const p = still ? 1 : Math.min(1, Math.max(0, (now - t.start) / t.span));
        t.angle = t.from + (t.to - t.from) * easeTurn(p);
        if (p >= 1) {
          t.moving = false;
          t.angle = t.up * Math.PI;
        }
        live = true;
      } else if (t.next) live = true;
    }
    return live;
  }

  private draw() {
    const { gl, grid, data } = this;
    // Flat tiles first, then shadows, then whatever is in the air on top of them.
    let i = 0;
    const write = (t: Tile) => {
      const swing = Math.abs(Math.sin(t.angle));
      data.set([t.col, t.row, t.angle, t.axis, t.moving ? swing * 0.55 : 0, t.seed], i);
      data.set(t.sides[0], i + 6);
      data.set(t.sides[1], i + 10);
      i += FLOATS;
    };
    for (const t of this.tiles) if (!t.moving && t.angle % Math.PI === 0) write(t);
    const flat = i / FLOATS;
    for (const t of this.tiles) if (t.moving) write(t);
    const air = i / FLOATS - flat;

    gl.bindBuffer(gl.ARRAY_BUFFER, this.instances);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, data, 0, i);
    gl.bindVertexArray(this.vao);

    const night = this.night * this.night * (3 - 2 * this.night);
    const mix = (key: 0 | 1 | 2 | 3) => rgb((DAY as Glazes)[key]).map((v, j) => v + (rgb((NIGHT as Glazes)[key])[j] - v) * night);
    if (this.bed === 'grout') {
      const day = [0.72, 0.78, 0.88];
      const dark = [0.025, 0.04, 0.15];
      const own = this.palettes[0] && rgb(this.palettes[0][0]).map((v) => v * 0.3);
      const [r, g, b] = own ?? day.map((v, j) => v + (dark[j] - v) * night);
      gl.clearColor(r, g, b, 1);
    } else gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    const tile = () => {
      const { u, program } = this.tile;
      gl.useProgram(program);
      gl.enable(gl.DEPTH_TEST);
      gl.disable(gl.BLEND);
      gl.uniform2f(u('uView'), grid.width, grid.height);
      gl.uniform2f(u('uOrigin'), grid.x, grid.y);
      gl.uniform1f(u('uTile'), grid.tile);
      gl.uniform1f(u('uGap'), this.gap);
      gl.uniform1f(u('uDepth'), 1500);
      gl.uniform2f(u('uEye'), grid.width * 0.5, grid.height * 0.42);
      gl.uniform1f(u('uTime'), this.clock);
      gl.uniform1f(u('uNight'), night);
      gl.uniform3f(u('uLamp'), this.lamp.x, this.lamp.y, this.lamp.on);
      gl.uniform2f(u('uScroll'), scrollX, scrollY);
      gl.uniform2f(u('uBoardGrid'), this.boardGrid[0], this.boardGrid[1]);
      gl.uniform4fv(u('uImgGrid'), this.images);
      gl.uniform4fv(u('uAnchor'), this.anchors);
      const own = (slot: 0 | 1) => this.palettes[slot]?.flatMap(rgb) ?? ([0, 1, 2, 3] as const).flatMap(mix);
      gl.uniform3fv(u('uGlaze'), new Float32Array([...own(0), ...own(1)]));
      gl.uniform1f(u('uSplit'), this.palettes[1] ? 1 : 0);
      gl.uniform1f(u('uGloss'), this.gloss);
    };
    const offset = (first: number) =>
      [[2, 2, 0], [3, 4, 2], [4, 4, 6], [5, 4, 10]].forEach(([slot, size, o]) =>
        gl.vertexAttribPointer(slot, size, gl.FLOAT, false, FLOATS * 4, (first * FLOATS + o) * 4),
      );

    offset(0);
    if (flat) {
      tile();
      gl.drawArraysInstanced(gl.TRIANGLES, 0, 12, flat); // front and back only
    }
    if (air) {
      offset(flat);
      const { u, program } = this.shadow;
      gl.useProgram(program);
      gl.disable(gl.DEPTH_TEST);
      gl.enable(gl.BLEND);
      gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.uniform2f(u('uView'), grid.width, grid.height);
      gl.uniform2f(u('uOrigin'), grid.x, grid.y);
      gl.uniform1f(u('uTile'), grid.tile);
      gl.uniform1f(u('uNight'), night);
      gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, air);
      tile();
      gl.drawArraysInstanced(gl.TRIANGLES, 0, 36, air);
      offset(0);
    }
  }
}

export type { Tile };
