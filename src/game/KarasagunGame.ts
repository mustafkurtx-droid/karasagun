import { bindLook } from '../core/look'
import * as T from 'three'
import '../ui/market.css'
import { Engine } from '../core/Engine'
import { CameraRig } from '../core/CameraRig'
import { GameState } from '../core/GameState'
import { PlayerKerem } from '../entities/PlayerKerem'
import { Abasi } from '../entities/Abasi'
import { PbrFactory, canvas } from '../textures/pbrFactory'
import { rng } from '../textures/noise'
import { LampHaze } from '../world/LampHaze'
import { Zone1Carsi } from '../world/zones/Zone1Carsi'
import { AudioEngine } from '../audio/AudioEngine'
import { HudOverlay } from '../ui/HudOverlay'
import { TitleAndEnd, type Screen } from '../ui/TitleAndEnd'
import { DossierMenu, type Page } from '../ui/DossierMenu'
import { SaveSystem, type ChapterSave } from '../save/SaveSystem'
import { carsi } from '../data/levels.json'
import type { Interactable } from '../physics/RaycastInteract'

export class KarasagunGame {
  private canvas = document.querySelector('canvas')!
  private engine = new Engine(this.canvas)
  private materials = new PbrFactory()
  private world = new Zone1Carsi(this.engine.scene, this.materials)
  private player: PlayerKerem
  private enemy = new Abasi(this.world.grid, this.materials)
  private rig = new CameraRig(this.engine.camera, this.world.grid)
  private haze = new LampHaze(this.materials)
  private audio = new AudioEngine()
  private saves = new SaveSystem()
  private menu = new TitleAndEnd()
  private dossier = new DossierMenu(this.audio)
  private hud = new HudOverlay()
  private state = new GameState()
  private mode: Screen | 'game' | 'folder' = 'title'
  private radio = true
  private slot?: ChapterSave
  private saving = false
  private keys = new Set<string>()
  private abort = new AbortController()
  private time = 0
  private step = 0
  private impact = 0
  private hurt = 0
  private transition = 0
  private focus?: Interactable
  private pendingStrike = 0
  private moving = new T.Vector3()
  private eye = new T.Vector3()
  private dir = new T.Vector3()
  private old = new T.Vector3()
  private disposed = false

  constructor(model: ConstructorParameters<typeof PlayerKerem>[1]) {
    this.player = new PlayerKerem(this.materials, model)
    const { scene } = this.engine
    scene.add(this.player.root, this.enemy.root)
    this.player.root.visible = false
    this.player.lamp.visible = false
    this.engine.camera.position.set(-1.47, 1.84, 10.58)
    this.engine.camera.lookAt(0.34, 1.51, 4.52)
    this.materials.clearFields()
    const grain = canvas(160),
      data = grain.createImageData(160, 160),
      rand = rng(75)
    for (let i = 0; i < data.data.length; i += 4) {
      data.data[i] = data.data[i + 1] = data.data[i + 2] = rand() * 255
      data.data[i + 3] = 255
    }
    grain.putImageData(data, 0, 0)
    document.documentElement.style.setProperty('--grain', 'url(' + grain.canvas.toDataURL() + ')')
    this.bind()
    this.menu.show('title', false)
    this.saves
      .read()
      .then((slot) => {
        if (this.disposed) return
        if (this.slot) return
        this.slot = slot
        if (this.mode === 'title' && slot) this.menu.show('title', !!slot)
      })
      .catch(() => {
        if (this.mode === 'title') this.menu.show('title', false, true)
      })
    this.engine.start((dt) => this.frame(dt))
    if (import.meta.env.DEV && location.search === '?chapter') Object.assign(window, { chapter: this })
  }

  private bind() {
    const options = { signal: this.abort.signal }
    document.addEventListener(
      'click',
      (event) => {
        const action = (event.target as HTMLElement).closest('button')?.dataset.action
        if (!action) return
        this.audio.unlock()
        if (action === 'help') {
          const help = this.menu.el.querySelector('aside')!
          help.hidden = !help.hidden
        } else if (action === 'load' && this.slot) this.start(this.slot)
        else if (action === 'new') this.start()
        else if (action === 'play') this.dossier.play(this.state)
        else if (action === 'close' || action === 'resume' || action === 'return') this.resume()
        else if (this.mode === 'folder') this.dossier.show(this.state, action as Page)
      },
      options,
    )
    window.addEventListener(
      'keydown',
      (e) => {
        if (e.ctrlKey || e.metaKey || e.altKey) return
        const key = e.code
        if (key === 'Tab' && (this.mode === 'game' || this.mode === 'folder')) e.preventDefault()
        if (e.repeat) return
        if (this.mode === 'title' && key === 'Enter' && document.activeElement === document.body) {
          this.audio.unlock()
          this.start(this.slot)
          return
        }
        if (this.mode === 'folder' && (key === 'Escape' || key === 'Tab')) {
          this.resume()
          return
        }
        if (this.mode === 'pause' && key === 'Escape') {
          this.resume()
          return
        }
        if (this.mode !== 'game') return
        this.keys.add(key)
        if (key === 'Escape') this.overlay('pause')
        if (key === 'Tab') {
          if (document.pointerLockElement === this.canvas) document.exitPointerLock()
          this.keys.clear()
          this.mode = 'folder'
          this.hud.visible(false)
          this.audio.proximity(0)
          this.dossier.show(this.state, 'items')
        }
        if (key === 'KeyH') this.hud.toggle()
        if (key === 'KeyF') {
          this.setLight(!this.state.flashlight)
          this.audio.fx?.click()
          this.hud.say(this.state.flashlight ? 'Fener açık' : 'Fener kapalı', 1.1)
        }
        if (key === 'KeyR') {
          this.radio = !this.radio
          this.audio.fx?.click()
        }
        if (key === 'KeyE' && this.focus) this.interact(this.focus)
        if (key === 'Space' || key === 'KeyQ') this.attack(key === 'KeyQ')
      },
      options,
    )
    window.addEventListener('keyup', (e) => this.keys.delete(e.code), options)
    window.addEventListener(
      'blur',
      () => {
        if (this.mode === 'game') this.overlay('pause')
      },
      options,
    )
    bindLook(
      this.canvas,
      this.rig,
      this.abort,
      () => this.mode === 'game',
      (text, t) => this.hud.say(text, t),
    )
  }
  private overlay(screen: Screen) {
    if (document.pointerLockElement === this.canvas) document.exitPointerLock()
    this.keys.clear()
    this.mode = screen
    this.hud.visible(false)
    this.audio.pause(true)
    this.menu.show(screen, !!this.slot)
  }
  private resume() {
    this.mode = 'game'
    this.menu.el.hidden = true
    this.dossier.close()
    this.hud.visible(true)
    this.audio.pause(false)
    this.keys.clear()
  }
  private setLight(on: boolean) {
    this.state.flashlight = this.player.lamp.visible = on
    this.materials.variant('lens', 'glass').emissiveIntensity = on ? 2 : 0
  }
  private start(save?: ChapterSave) {
    this.state = new GameState()
    const s = this.state,
      p = this.player.root
    s.inventory = new Set(
      save?.inventory ?? [
        'Paslı boru',
        'Eski tabanca',
        'El radyosu',
        'Göğüs feneri',
        'Adres notu',
        'Aylin’in kaseti',
      ],
    )
    s.tapes = new Set(save?.tapes ?? ['tape'])
    s.readDocs = new Set(save?.readDocs)
    s.ammo = save?.ammo ?? 2
    s.health = save?.health ?? 100
    s.flags = { ...save?.flags }
    this.radio = save?.radio ?? true
    this.setLight(save?.light ?? true)
    p.position.fromArray(save?.playerPos ?? carsi.start)
    p.visible = true
    p.rotation.y = save?.yaw ?? 0
    this.rig.reset(p.rotation.y)
    this.enemy.reset(save?.enemyPos ?? carsi.enemy, save?.enemyHp ?? 100)
    s.realm = save?.realm ?? 'ak-yaruk'
    this.world.realm.apply(s.realm)
    this.enemy.root.visible = s.realm === 'al-karang' && this.enemy.hp > 0
    this.step = this.pendingStrike = this.hurt = this.impact = this.transition = 0
    this.focus = undefined
    this.resume()
    this.hud.say(
      save
        ? 'Taş Han  ·  Kayıt yüklendi'
        : 'Kız kardeşim Aylin üç haftadır kayıp. Elimde bir adresle bir kaset var.',
      save ? 1.6 : 4.2,
    )
  }
  private async save() {
    if (this.saving) return
    this.saving = true
    const s = this.state
    const snapshot: ChapterSave = {
      slotId: 'han',
      version: 1,
      timestamp: Date.now(),
      zone: s.zone,
      realm: s.realm,
      playerPos: this.player.root.position.toArray(),
      yaw: this.rig.yaw,
      light: s.flashlight,
      radio: this.radio,
      health: s.health,
      ammo: s.ammo,
      inventory: [...s.inventory],
      readDocs: [...s.readDocs],
      flags: { ...s.flags },
      enemyHp: this.enemy.hp,
      enemyPos: this.enemy.root.position.toArray(),
      tapes: [...s.tapes],
    }
    try {
      await this.saves.write(snapshot)
      this.slot = snapshot
      if (this.state === s) this.hud.say('Oyun kaydedildi. Nöbet defteri dosyana eklendi.', 2.4)
      if (this.mode === 'pause' || this.mode === 'death') this.menu.show(this.mode, true)
    } catch {
      this.hud.say('Kayıt yazılamadı. Tarayıcıda yerel depolamayı kontrol et.', 4)
    } finally {
      this.saving = false
    }
  }
  private interact(target: Interactable) {
    const s = this.state,
      seen = s.flags[target.id]
    this.world.interact.use(target, s)
    switch (target.id) {
      case 'desk':
        this.audio.fx?.click()
        void this.save()
        break
      case 'sign':
        this.hud.say('Sağlık Ocağı  •  Taş Han Sokak, No. 7')
        break
      case 'phone':
        this.audio.fx?.burst(1510, 2, 0.4)
        this.audio.fx?.tone(443, 434, 2, 0.15)
        this.hud.say('“Yedi numara… Aylin?” Hat kesildi.')
        break
      case 'car':
        if (!seen) {
          s.ammo += 2
          this.audio.fx?.click()
        }
        this.hud.say(seen ? 'Bagaj boş.' : 'Eski bir zarfın içinde iki mermi buldum.')
        break
      case 'gate':
        if (!s.flags.complete) {
          s.flags.complete = true
          s.inventory.add('Yatılı okul anahtarı')
          this.changeRealm(false)
          this.overlay('finish')
        } else this.hud.say('Okul anahtarı cebimde.')
    }
  }
  private changeRealm(dark: boolean) {
    this.state.realm = dark ? 'al-karang' : 'ak-yaruk'
    this.world.realm.apply(this.state.realm)
    this.enemy.root.visible = dark && this.enemy.hp > 0
    this.transition = 1.32
    this.audio.fx?.shift()
    if (dark) this.hud.say('Hoparlörün sesi… Aylin’in kasetindekiyle aynı.', 2.6)
    else this.audio.proximity(0)
  }
  private attack(ranged: boolean) {
    if (this.player.attacking || this.impact > 0) return
    if (ranged && !this.state.ammo) {
      this.hud.say('Mermi kalmadı.', 1)
      this.audio.fx?.click()
      return
    }
    this.player.attack(ranged)
    if (ranged) this.state.ammo--
    this.pendingStrike = ranged ? 2 : 1
    this.impact = ranged ? 0.075 : 0.22
    this.audio.fx?.burst(ranged ? 410 : 846, ranged ? 0.62 : 0.29, ranged ? 0.77 : 0.21)
  }
  private resolveStrike() {
    const ranged = this.pendingStrike === 2
    this.pendingStrike = 0
    const p = this.player.root.position,
      v = this.enemy.root.position.clone().sub(p)
    if (
      !this.enemy.root.visible ||
      !this.enemy.hp ||
      v.length() > (ranged ? 7 : 1.94) ||
      !this.enemy.clearLine(p)
    )
      return
    if (v.normalize().dot(this.dir) < (ranged ? 0.884 : 0.29)) return
    this.enemy.hit(ranged ? 55 : 35)
    this.audio.fx?.tone(162, 39, 0.54, 0.26)
    this.hud.say(this.enemy.hp ? 'Abası sendeledi.' : 'Cızırtı kesildi.', 1)
  }
  private objective() {
    if (this.state.flags.complete) return 'Okul anahtarı bulundu'
    if (this.state.realm === 'al-karang')
      return this.enemy.hp ? 'Damgaya ulaş   ·   Boşluk yakın / Q uzak' : 'Kapıdaki kızıl damgayı incele'
    if (this.state.flags.desk) return 'Avluya geç   ·   Kızıl damgayı bul'
    return 'Taş Han’ın bekçi masasını bul   ·   Tab ile dosyayı aç'
  }
  private frame(dt: number) {
    if (!this.canvas.dataset.ready) {
      this.canvas.dataset.ready = 'true'
      document.querySelector('#loading')?.remove()
    }
    if (this.mode === 'title') {
      this.world.update((this.time += dt), false)
      return
    }
    if (this.mode !== 'game') return
    this.time += dt
    const held = (...codes: string[]) => Number(codes.some((c) => this.keys.has(c)))
    const move = this.moving
      .set(
        held('KeyD', 'ArrowRight') - held('KeyA', 'ArrowLeft'),
        0,
        held('KeyS', 'ArrowDown') - held('KeyW', 'ArrowUp'),
      )
      .normalize()
    const sideways = move.x,
      backward = move.z > 0,
      run = move.z < 0 && !!held('ShiftLeft', 'ShiftRight')
    const p = this.player.root.position
    this.old.copy(p)
    this.rig.orient(move, dt)
    this.player.update(
      dt,
      this.time,
      move,
      run,
      this.world.grid,
      this.rig.yaw,
      backward,
      sideways,
      this.rig.pitch,
    )
    this.rig.update(p, dt)
    this.haze.update(this.player.lamp, this.engine.camera, p)
    this.eye.copy(p).y += 1.38
    this.dir.set(0, 0, -1).applyQuaternion(this.player.root.quaternion)
    this.focus = this.world.interact.focus(this.eye, this.dir, 2.39)
    if (p.z < carsi.threshold && !this.state.flags.complete && this.state.realm === 'ak-yaruk')
      this.changeRealm(true)
    const dark = this.state.realm === 'al-karang'
    this.world.update(this.time, dark)
    this.step += p.distanceTo(this.old)
    if (this.step > (run ? 0.91 : 0.64)) {
      this.audio.fx?.step(dark)
      this.step = 0
    }
    this.transition -= dt
    this.impact -= dt
    this.hurt -= dt
    document.body.classList.toggle('shift', this.transition > 0)
    document.body.classList.toggle('hit', this.hurt > 0)
    if (this.pendingStrike && this.impact <= 0) this.resolveStrike()
    if (dark && this.enemy.root.visible) {
      const damage = this.enemy.update(dt, this.time, p)
      if (damage) {
        this.state.health = Math.max(0, this.state.health - damage)
        this.hurt = 0.42
        this.audio.fx?.tone(131, 33, 0.43, 0.52)
        if (!this.state.health) {
          this.overlay('death')
          return
        }
      }
    }
    const strength =
      this.radio && dark && this.enemy.hp
        ? Math.max(0, 1 - p.distanceTo(this.enemy.root.position) / 10)
        : 0
    this.audio.proximity(strength)
    this.hud.update(dt, this.state, this.radio, this.focus?.label ?? '', this.objective())
  }
  dispose() {
    if (this.disposed) return
    this.disposed = true
    this.abort.abort()
    this.dossier.close()
    this.menu.el.remove()
    this.dossier.el.remove()
    this.hud.status.remove()
    this.audio.dispose()
    this.saves.dispose()
    this.world.realm.dispose()
    this.player.dispose()
    this.engine.dispose()
    this.materials.dispose()
  }
}
