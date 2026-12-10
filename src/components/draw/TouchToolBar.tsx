// The design tools on a touch screen (9 Dec 2026, Sinnie: "I want the iPad version of my tool"). The tools ask the
// keyboard for a few things (Enter finishes a line or sets a typed value, Backspace drops the last corner, Esc ends the
// tool, Delete removes the selected mass); on an iPad without a keyboard this bar over the model does the same, by
// pressing those keys for the tools (lib/touch.ts pressKey), so DrawTools keeps one way of doing each. It shows only while
// the last press was a finger or the Pencil; with a mouse or trackpad nothing changes.
import { useState } from 'react'
import { setTool, toolDef, useDraw, type ToolId } from '../../lib/drawTools'
import { pressKey, useTouch } from '../../lib/touch'
import { useStore } from '../../store'

const HINT: Partial<Record<ToolId, string>> = {
  line: 'Tap each corner. Tap the first corner to close the shape.',
  rect: 'Drag a footprint on the ground. Start on a roof to stack on it.',
  circle: 'Drag out from the centre.',
  erase: 'Tap a mass to delete it.',
  move: 'Drag a mass.',
  copy: 'Drag a mass to copy it, then enter how many copies in a row.',
  rotate: 'Drag left or right on a mass.',
  off: 'Tap a mass, then drag or enter metres to grow or shrink its outline.',
  pull: 'Drag a face. Or tap a roof or wall, then enter metres.',
  split: 'Tap where the cut starts, then where it ends.',
  bool: 'Tap the first mass, then the second.',
  len: 'Tap a wall, then enter its new length.',
  core: 'Drag inside a mass to place its core. Tap a core to remove it.',
  measure: 'Tap two points.',
  place: 'Tap the site where the tower should stand.',
}
/** Tools that take a typed number, and what it means. */
const VALUE: Partial<Record<ToolId, string>> = { pull: 'Metres', off: 'Metres', len: 'Length, m', copy: 'Copies' }

const btn = 'flex h-11 shrink-0 items-center justify-center rounded-xl px-3.5 text-control font-medium outline-none focus-visible:ring-2 focus-visible:ring-accent'

export default function TouchToolBar() {
  const touch = useTouch((s) => s.touch)
  const tool = useDraw((s) => s.tool)
  const selected = useStore((s) => s.selectedTower)
  const present = useStore((s) => s.phase === 'present')
  const [value, setValue] = useState('')
  if (!touch || present) return null
  if (tool === 'select' && !selected) return null
  const send = () => {
    const v = value.trim()
    if (!/^-?[0-9]*\.?[0-9]+$/.test(v)) return
    for (const ch of v) pressKey(ch)
    pressKey('Enter')
    setValue('')
    ;(document.activeElement as HTMLElement | null)?.blur?.()
  }
  const label = VALUE[tool]
  return (
    <div data-testid="touch-tool-bar" role="toolbar" aria-label="Design tool actions"
      className="glass absolute bottom-3 left-1/2 z-30 flex max-w-[calc(100%-1.5rem)] -translate-x-1/2 items-center gap-1.5 rounded-2xl bg-panel p-1.5 text-ink">
      {tool === 'select' ? (
        <button type="button" data-testid="touch-delete" onClick={() => pressKey('Delete')} className={`${btn} border border-line bg-panel text-error`}>Delete mass</button>
      ) : (<>
        <span className="hidden min-w-0 px-2 text-meta leading-snug text-muted min-[700px]:block min-[700px]:max-w-[16rem]" data-testid="touch-hint">
          <b className="font-semibold text-ink">{toolDef(tool)?.label.split(':')[0]}</b> {HINT[tool]}
        </span>
        {tool === 'line' && <>
          <button type="button" data-testid="touch-undo-point" onClick={() => pressKey('Backspace')} className={`${btn} border border-line bg-panel`}>Undo point</button>
          <button type="button" data-testid="touch-finish" onClick={() => pressKey('Enter')} className={`${btn} bg-accent text-white`}>Finish</button>
        </>}
        {tool === 'split' && <button type="button" data-testid="touch-apply-cut" onClick={() => pressKey('Enter')} className={`${btn} bg-accent text-white`}>Cut</button>}
        {label && (
          <form className="flex items-center gap-1" onSubmit={(e) => { e.preventDefault(); send() }}>
            <input value={value} onChange={(e) => setValue(e.target.value)} inputMode="decimal" enterKeyHint="done" aria-label={label} placeholder={label}
              data-testid="touch-value" className="h-11 w-24 rounded-xl border border-line bg-subtle px-2.5 text-right text-[16px] tabular-nums text-ink outline-none focus-visible:ring-2 focus-visible:ring-accent" />
            <button type="submit" data-testid="touch-apply" disabled={!value.trim()} className={`${btn} bg-accent text-white disabled:opacity-40`}>Set</button>
          </form>
        )}
        <button type="button" data-testid="touch-done" onClick={() => { pressKey('Escape'); setTool('select') }} className={`${btn} border border-line bg-panel`}>Done</button>
      </>)}
    </div>
  )
}
