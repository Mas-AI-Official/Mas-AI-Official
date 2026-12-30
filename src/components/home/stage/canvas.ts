import type { Palette } from './field'

/** The drawing's colours come from the CSS variables where it sits, so it is light on paper and dark on blue. */
export function readPalette(el: Element): Palette {
  const cs = getComputedStyle(el)
  const v = (name: string) => cs.getPropertyValue(name).trim()
  return {
    ground: v('--ground'), panel: v('--panel'), panelHi: v('--panel-hi'), line: v('--line'), line2: v('--line-2'),
    lineUi: v('--line-ui'), text: v('--text'), text2: v('--text-2'), text3: v('--text-3'), gold: v('--gold'),
    goldDeep: v('--gold-deep'), blue: v('--blue'), cyan: v('--cyan'), ok: v('--ok'), friction: v('--friction'),
    sans: getComputedStyle(document.body).fontFamily,
    mono: getComputedStyle(document.body).fontFamily,
  }
}

export function sizeCanvas(canvas: HTMLCanvasElement, w: number, h: number, offsetX = 0) {
  const dpr = Math.min(2, window.devicePixelRatio || 1)
  canvas.width = Math.round(w * dpr)
  canvas.height = Math.round(h * dpr)
  const ctx = canvas.getContext('2d')
  ctx?.setTransform(dpr, 0, 0, dpr, -offsetX * dpr, 0)
  return ctx
}
