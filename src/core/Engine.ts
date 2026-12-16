import * as T from 'three'
export class Engine {
  readonly scene = new T.Scene()
  readonly camera = new T.PerspectiveCamera(60, 1, 0.035, 42)
  readonly renderer: T.WebGLRenderer
  private resize = () => {
    const w = innerWidth,
      h = innerHeight
    this.camera.aspect = w / h
    this.camera.updateProjectionMatrix()
    this.renderer.setPixelRatio(Math.min(1.5, devicePixelRatio, 1920 / w))
    this.renderer.setSize(w, h, false)
  }
  constructor(canvas: HTMLCanvasElement) {
    const context = canvas.getContext('webgl2', { antialias: true, alpha: false })
    if (!context) throw new Error('WebGL 2 açılamadı. Tarayıcının donanım hızlandırmasını kontrol et.')
    const r = (this.renderer = new T.WebGLRenderer({ canvas, context, antialias: true }))
    r.toneMapping = T.ACESFilmicToneMapping
    r.toneMappingExposure = 1.04
    r.outputColorSpace = T.SRGBColorSpace
    r.shadowMap.enabled = true
    r.shadowMap.type = T.PCFSoftShadowMap
    this.resize()
    window.addEventListener('resize', this.resize)
  }
  start(update: (dt: number, time: number) => void) {
    let last = performance.now(),
      t = 0
    this.renderer.setAnimationLoop((now) => {
      const dt = Math.max(0, Math.min(0.08, (now - last) / 1000))
      last = now
      if (document.hidden) return
      update(dt, (t += dt))
      this.renderer.render(this.scene, this.camera)
    })
  }
  dispose() {
    this.renderer.setAnimationLoop(null)
    window.removeEventListener('resize', this.resize)
    const geometries = new Set<T.BufferGeometry>()
    this.scene.traverse((o) => {
      if (o instanceof T.Mesh || o instanceof T.Points) geometries.add(o.geometry)
      if (o instanceof T.InstancedMesh || o instanceof T.Light) o.dispose()
    })
    geometries.forEach((g) => g.dispose())
    this.scene.clear()
    this.renderer.dispose()
  }
}
