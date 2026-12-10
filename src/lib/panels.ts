// Which side panels are showing (UI review, 3 Nov: at 1440 px the two panels left the map about half the window).
// Hidden, a panel folds to a thin rail with a button to bring it back; [ and ] toggle them. Remembered in this browser.
import { create } from 'zustand'

export type Side = 'left' | 'right'
const KEY = 'ts.panels'

function read(): Record<Side, boolean> {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<Record<Side, boolean>>
    return { left: v.left !== false, right: v.right !== false }
  } catch { return { left: true, right: true } }
}

export const usePanels = create<Record<Side, boolean>>(() => read())
usePanels.subscribe((s) => { try { localStorage.setItem(KEY, JSON.stringify(s)) } catch { /* storage off: still works this session */ } })

// Narrow screens (an iPad, landscape 1024 px or portrait; 9 Dec 2026: "I want the iPad version of my tool"): with
// both side panels open the model kept about 400 px, so under 1100 px one side panel shows at a time. Opening one folds
// the other; the model gets the rest.
// A touch screen up to 1400 px (iPad Pro 11 landscape is 1194 px, 13 in 1366 px) counts as narrow too (9 Dec 2026:
// "not clustered" on an iPad Pro 11).
// Since 9 Dec 2026 ("I don't like how the right and left panel can't be opened at the same time") only a phone-sized
// window keeps one panel at a time; a tablet can open both (upright they sit side by side under the model).
export const COMPACT_QUERY = '(max-width: 699px)'
export const isCompact = () => typeof matchMedia === 'function' && matchMedia(COMPACT_QUERY).matches

export function togglePanel(side: Side) {
  const other: Side = side === 'left' ? 'right' : 'left'
  usePanels.setState((s) => (!s[side] && isCompact() ? { [side]: true, [other]: false } : { [side]: !s[side] }) as Record<Side, boolean>)
}

/** On a narrow screen, or when the window becomes one, keep only one side panel open (the left, the workflow, first). */
export function startCompactPanels(): () => void {
  if (typeof matchMedia !== 'function') return () => {}
  const mq = matchMedia(COMPACT_QUERY)
  const fit = () => { if (mq.matches) { const s = usePanels.getState(); if (s.left && s.right) usePanels.setState({ left: true, right: false }) } }
  fit()
  mq.addEventListener('change', fit)
  return () => mq.removeEventListener('change', fit)
}

export const PANEL_NAME: Record<Side, string> = { left: 'design tools', right: 'results' }

// ---------------------------------------------------------------- widths (overnight brief, 8 Nov)
// "Start with narrower, adjustable panels": about 288 px left and 304 px right at 1440 px (264 / 280 px below 1400 px,
// so the model keeps at least 55% of a 1280 px window; src/index.css --left-w / --right-w). A drag on the edge between a
// panel and the model, or the arrow keys on it, sets a width of its own (240–440 px); a double-click goes back to the
// default. Remembered in this browser.
const WKEY = 'ts.panelWidths'
export const WIDTH_MIN = 240, WIDTH_MAX = 440
type Widths = Partial<Record<Side, number>>
function readWidths(): Widths {
  try { const v = JSON.parse(localStorage.getItem(WKEY) ?? '{}') as Widths; return v && typeof v === 'object' ? v : {} } catch { return {} }
}
export const usePanelWidths = create<Widths>(() => readWidths())
usePanelWidths.subscribe((s) => { try { localStorage.setItem(WKEY, JSON.stringify(s)) } catch { /* this session only */ } })
export const clampWidth = (w: number) => Math.round(Math.max(WIDTH_MIN, Math.min(WIDTH_MAX, w)))
export function setPanelWidth(side: Side, w: number | null) {
  usePanelWidths.setState((s) => { const n = { ...s }; if (w == null) delete n[side]; else n[side] = clampWidth(w); return n }, true)
}
