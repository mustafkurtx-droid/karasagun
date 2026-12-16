import type { WorldRealm } from './GameState'
export interface Events {
  realmShift: WorldRealm
  radioProximity: number
  pickup: string
  damage: number
  flashlight: boolean
  examine: string
  attack: void
}
export class EventBus {
  private bus = new EventTarget()
  on<K extends keyof Events>(name: K, fn: (payload: Events[K]) => void) {
    const run = (e: Event) => fn((e as CustomEvent<Events[K]>).detail)
    this.bus.addEventListener(name, run)
    return () => this.bus.removeEventListener(name, run)
  }
  emit<K extends keyof Events>(name: K, value: Events[K]) {
    this.bus.dispatchEvent(new CustomEvent(name, { detail: value }))
  }
}
