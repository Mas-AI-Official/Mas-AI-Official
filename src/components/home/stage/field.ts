/** Shapes and helpers for the drawings on the services pages (systems.ts). No DOM access. */

export type Vec = { x: number; y: number }

export type Kind = 'lead' | 'message' | 'row' | 'booking' | 'invoice'

export type Palette = Record<
  'ground' | 'panel' | 'panelHi' | 'line' | 'line2' | 'lineUi' | 'text' | 'text2' | 'text3' | 'gold' | 'goldDeep' | 'blue' | 'cyan' | 'ok' | 'friction',
  string
> & { sans: string; mono: string }

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t

export function smooth(e0: number, e1: number, x: number) {
  const t = clamp((x - e0) / (e1 - e0))
  return t * t * (3 - 2 * t)
}

/** Tokens are #rrggbb; canvas gets rgba() so alpha never depends on color-mix support. */
export function withAlpha(color: string, a: number) {
  const m = /^#([0-9a-f]{6})$/i.exec(color.trim())
  if (!m || a >= 1) return color
  const n = parseInt(m[1], 16)
  return `rgba(${n >> 16}, ${(n >> 8) & 255}, ${n & 255}, ${clamp(a).toFixed(3)})`
}

export function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, r)
}

export function glyph(ctx: CanvasRenderingContext2D, pal: Palette, kind: Kind, p: Vec, w: number, ink: string) {
  const h = w * 0.68
  const x = p.x - w / 2, y = p.y - h / 2
  roundRect(ctx, x, y, w, h, Math.min(3, w * 0.15))
  ctx.fillStyle = pal.ground
  ctx.fill()
  ctx.strokeStyle = ink
  ctx.lineWidth = 1
  ctx.stroke()
  ctx.beginPath()
  if (kind === 'lead') {
    ctx.arc(p.x, p.y, w * 0.13, 0, Math.PI * 2)
    ctx.fillStyle = ink
    ctx.fill()
    return
  }
  if (kind === 'message') {
    ctx.moveTo(x + 1.5, y + 1.5)
    ctx.lineTo(p.x, p.y + h * 0.12)
    ctx.lineTo(x + w - 1.5, y + 1.5)
  } else if (kind === 'row') {
    ctx.moveTo(x + w * 0.2, p.y - h * 0.15)
    ctx.lineTo(x + w * 0.8, p.y - h * 0.15)
    ctx.moveTo(x + w * 0.2, p.y + h * 0.18)
    ctx.lineTo(x + w * 0.62, p.y + h * 0.18)
  } else if (kind === 'booking') {
    ctx.moveTo(x, y + h * 0.3)
    ctx.lineTo(x + w, y + h * 0.3)
    ctx.moveTo(p.x + w * 0.12, p.y + h * 0.16)
    ctx.arc(p.x, p.y + h * 0.16, w * 0.12, 0, Math.PI * 2)
  } else {
    for (let i = 0; i < 3; i++) {
      ctx.moveTo(x + w * 0.22, y + h * (0.3 + i * 0.2))
      ctx.lineTo(x + w * (i === 2 ? 0.5 : 0.78), y + h * (0.3 + i * 0.2))
    }
  }
  ctx.stroke()
}

/** A station: fixed-size label in screen space so it stays legible at every zoom. */
/** A station's box in canvas px: the world size at scale s, never smaller than its label needs. */
/**
 * Label widths, measured once per font and text. Every station asked for its size on every frame, and each ask set
 * ctx.font and measured the text again: the largest self time on the page in the 2026-11-12 profile (4x slowed CPU),
 * enough to block a slow phone while the diagram is on screen. Cleared when web fonts finish loading, because a width
 * measured against the fallback font is wrong afterwards.
 */
const BOX = { w: 108, h: 40 }

const labelWidths = new Map<string, number>()

export function stationSize(ctx: CanvasRenderingContext2D, pal: Palette, label: string, s: number, phone: boolean) {
  const px = phone ? 11 : 12.5
  const font = `600 ${px}px ${pal.sans}`
  const key = `${font}\n${label}`
  let tw = labelWidths.get(key)
  if (tw === undefined) {
    ctx.save()
    ctx.font = font
    tw = ctx.measureText(label).width
    ctx.restore()
    labelWidths.set(key, tw)
  }
  return { w: Math.max(BOX.w * s, tw + 18), h: Math.max(BOX.h * s, px + 12), px }
}

export function station(ctx: CanvasRenderingContext2D, pal: Palette, label: string, p: Vec, s: number, phone: boolean, opts: { alpha?: number; status?: number; stroke?: string } = {}) {
  const { w, h, px } = stationSize(ctx, pal, label, s, phone)
  ctx.save()
  ctx.globalAlpha *= opts.alpha ?? 1
  ctx.font = `600 ${px}px ${pal.sans}`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  roundRect(ctx, p.x - w / 2, p.y - h / 2, w, h, 6)
  ctx.fillStyle = pal.panel
  ctx.fill()
  ctx.strokeStyle = opts.stroke ?? pal.line2
  ctx.lineWidth = 1
  ctx.stroke()
  ctx.fillStyle = pal.text
  ctx.fillText(label, p.x, p.y + 0.5)
  if (opts.status && opts.status > 0.01) {
    ctx.globalAlpha *= opts.status
    ctx.beginPath()
    ctx.arc(p.x + w / 2 - 7, p.y - h / 2 + 7, 3, 0, Math.PI * 2)
    ctx.fillStyle = pal.ok
    ctx.fill()
  }
  ctx.restore()
  return { w, h }
}
