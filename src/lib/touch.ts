// Touch screens (an iPad; 9 Dec 2026, Sinnie: "I want the iPad version of my tool"). An iPad has no keyboard and no
// hover unless one is attached, so what the toolkit asks of a keyboard (Enter to finish a line, Esc to cancel, Delete,
// a typed length) gets on-screen buttons while the last press was a finger or the Pencil (components/draw/TouchToolBar).
// With a trackpad or mouse the desktop behaviour stays. <html data-input="touch|mouse"> lets CSS follow the same switch.
import { create } from 'zustand'

export const useTouch = create<{ touch: boolean }>(() => ({
  touch: typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches,
}))

const mark = (touch: boolean) => { if (typeof document !== 'undefined') document.documentElement.dataset.input = touch ? 'touch' : 'mouse' }

/** Follow the kind of pointer used last. */
export function startTouch(): () => void {
  if (typeof window === 'undefined') return () => {}
  mark(useTouch.getState().touch)
  const down = (e: PointerEvent) => {
    const touch = e.pointerType === 'touch' || e.pointerType === 'pen'
    if (touch !== useTouch.getState().touch) { useTouch.setState({ touch }); mark(touch) }
  }
  window.addEventListener('pointerdown', down, { capture: true, passive: true })
  return () => window.removeEventListener('pointerdown', down, { capture: true })
}

/**
 * Press a key for the tools that listen for one (DrawTools listens on window and ignores keys aimed at a text field), sent
 * from <body> so its "only from the model or nothing focused" rule for Delete holds.
 */
export function pressKey(key: string) {
  document.body.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }))
}
