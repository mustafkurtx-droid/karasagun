import type { CameraRig } from './CameraRig'
export function bindLook(
  view: HTMLCanvasElement,
  rig: CameraRig,
  abort: AbortController,
  active: () => boolean,
  say: (text: string, duration: number) => void,
) {
  const options = { signal: abort.signal }
  let dragPointer: number | undefined
  let lockSettling = false
  const clampDelta = (n: number) => Math.max(-120, Math.min(120, n))
  const releasePointer = () => {
    dragPointer = undefined
  }
  view.addEventListener('contextmenu', (e) => e.preventDefault(), options)
  document.addEventListener(
    'pointerlockchange',
    () => {
      if (document.pointerLockElement === view) {
        lockSettling = true
        releasePointer()
        if (active()) say('Kamera serbest • Çıkmak için ESC', 2.2)
      }
    },
    options,
  )
  document.addEventListener(
    'mousemove',
    (e) => {
      if (document.pointerLockElement !== view) return
      if (lockSettling) {
        lockSettling = false
        if (Math.abs(e.movementX) > 100 || Math.abs(e.movementY) > 100) return
      }
      if (active()) rig.look(clampDelta(e.movementX), clampDelta(e.movementY))
    },
    options,
  )
  view.addEventListener(
    'pointerdown',
    (e) => {
      if (!active()) return
      if (e.button !== 0 && e.button !== 2) return
      e.preventDefault()
      if (e.button === 0 && document.pointerLockElement !== view) {
        try {
          void Promise.resolve(view.requestPointerLock?.()).catch(() => {})
        } catch {
          // Pointer lock unsupported or blocked; drag fallback handles look.
        }
      }
      if (document.pointerLockElement !== view) {
        try {
          view.setPointerCapture(e.pointerId)
        } catch {
          // Ignore synthetic pointer capture issues.
        }
        dragPointer = e.pointerId
      }
    },
    options,
  )
  view.addEventListener(
    'pointermove',
    (e) => {
      if (document.pointerLockElement === view) return
      if (e.pointerId === dragPointer && e.buttons & 3) {
        if (active()) rig.look(clampDelta(e.movementX), clampDelta(e.movementY))
      }
    },
    options,
  )
  view.addEventListener(
    'pointerup',
    (e) => {
      if (e.pointerId === dragPointer) releasePointer()
    },
    options,
  )
  view.addEventListener(
    'pointercancel',
    (e) => {
      if (e.pointerId === dragPointer) releasePointer()
    },
    options,
  )
  view.addEventListener(
    'lostpointercapture',
    (e) => {
      if (e.pointerId === dragPointer) releasePointer()
    },
    options,
  )
  window.addEventListener('blur', releasePointer, options)
  view.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault()
      if (active()) rig.zoom(e.deltaY)
    },
    { passive: false, signal: abort.signal },
  )
}
