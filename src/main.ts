import { bindLook } from './core/look'
import './style.css'
import * as T from 'three'
import { LampHaze } from './world/LampHaze'
import { Engine } from './core/Engine'
import { CameraRig } from './core/CameraRig'
import { GameState } from './core/GameState'
import { EventBus } from './core/EventBus'
import { PbrFactory, canvas } from './textures/pbrFactory'
import { rng } from './textures/noise'
import { PlayerKerem, loadKerem } from './entities/PlayerKerem'
import { Passage } from './world/Passage'
import { passage } from './data/levels.json'

import { KarasagunGame } from './game/KarasagunGame'

async function init() {
  const model = await loadKerem()
  if (!(import.meta.env.DEV && location.search === '?test')) {
    const game = new KarasagunGame(model)
    window.addEventListener('pagehide', (e) => {
      if (!e.persisted) game.dispose()
    })
    if (import.meta.hot) import.meta.hot.dispose(() => game.dispose())
    return
  }
  const view = document.querySelector('canvas')!,
    hint = document.querySelector<HTMLElement>('#hint')!
  const engine = new Engine(view),
    state = new GameState(),
    events = new EventBus()
  const factory = new PbrFactory(),
    world = new Passage(engine.scene, factory)
  const kerem = new PlayerKerem(factory, model),
    rig = new CameraRig(engine.camera, world.grid)
  engine.scene.add(kerem.root)
  kerem.root.position.fromArray(passage.start)
  const haze = new LampHaze(factory)
  factory.clearFields()
  const c = canvas(192),
    image = c.createImageData(192, 192),
    rand = rng(44)
  for (let i = 0; i < image.data.length; i += 4) {
    image.data[i] = image.data[i + 1] = image.data[i + 2] = rand() * 255
    image.data[i + 3] = 255
  }
  c.putImageData(image, 0, 0)
  document.documentElement.style.setProperty('--grain', 'url(' + c.canvas.toDataURL() + ')')
  const keys = new Set<string>(),
    abort = new AbortController(),
    options = { signal: abort.signal }
  let target: ReturnType<typeof world.interact.focus>,
    message = '',
    remaining = 0
  const say = (s: string, seconds: number) => {
    message = s
    remaining = seconds
  }
  events.on('flashlight', (v) => {
    state.flashlight = kerem.lamp.visible = v
    factory.variant('lens', 'glass').emissiveIntensity = v ? 2 : 0
    say(v ? 'Fener açık' : 'Fener kapalı', 0.91)
  })
  events.on('attack', () => kerem.attack())
  events.on('examine', (id) => say(id.startsWith('door') ? passage.doorNote : passage.inscription, 3.8))
  window.addEventListener(
    'keydown',
    (e) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return
      keys.add(e.code)
      switch (e.code) {
        case 'KeyF':
          events.emit('flashlight', !state.flashlight)
          break
        case 'Space':
          events.emit('attack', undefined)
          break
        case 'KeyH': {
          const bar = document.querySelector('footer')!
          bar.hidden = !bar.hidden
          break
        }
        case 'KeyE':
          if (target && world.interact.use(target, state)) events.emit('examine', target.id)
          else say('Yakında incelenecek bir şey yok.', 1)
      }
    },
    options,
  )
  window.addEventListener('keyup', (e) => keys.delete(e.code), options)
  window.addEventListener('blur', () => keys.clear(), options)
  bindLook(view, rig, abort, () => true, say)
  const held = (...codes: string[]) => Number(codes.some((k) => keys.has(k)))
  const move = new T.Vector3(),
    dir = new T.Vector3(),
    eye = new T.Vector3()
  let first = true
  engine.start((dt, t) => {
    move
      .set(
        held('KeyD', 'ArrowRight') - held('KeyA', 'ArrowLeft'),
        0,
        held('KeyS', 'ArrowDown') - held('KeyW', 'ArrowUp'),
      )
      .normalize()
    const sideways = move.x
    const backward = move.z > 0
    const running = move.z < 0 && !!held('ShiftLeft', 'ShiftRight')
    rig.orient(move, dt)
    kerem.update(dt, t, move, running, world.grid, rig.yaw, backward, sideways, rig.pitch)
    kerem.root.position.z = Math.min(kerem.root.position.z, 7.4)
    world.update(t)
    const p = kerem.root.position
    rig.update(p, dt)
    haze.update(kerem.lamp, engine.camera, p)
    eye.copy(p)
    eye.y += 1.38
    dir.set(0, 0, -1).applyQuaternion(engine.camera.quaternion)
    target = world.interact.focus(eye, dir)
    remaining -= dt
    const label = remaining > 0 ? message : target ? '[E]  ' + target.label : ''
    if (hint.textContent !== label) hint.textContent = label
    if (first) {
      first = false
      document.querySelector('#loading')?.remove()
      view.dataset.ready = 'true'
    }
  })
  const dispose = () => {
    abort.abort()
    kerem.dispose()
    engine.dispose()
    factory.dispose()
  }
  window.addEventListener(
    'pagehide',
    (e) => {
      if (!e.persisted) dispose()
    },
    options,
  )
  if (import.meta.hot) import.meta.hot.dispose(dispose)
  if (import.meta.env.DEV && location.search.includes('test')) {
    Object.assign(window, {
      debugGame: { engine, world, kerem, rig, state, factory },
    })
  }
}
requestAnimationFrame(() =>
  requestAnimationFrame(async () => {
    try {
      await init()
    } catch (error) {
      document.querySelector('#loading')!.textContent = String(error)
      throw error
    }
  }),
)
