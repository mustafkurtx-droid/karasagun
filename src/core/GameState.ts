export type WorldRealm = 'ak-yaruk' | 'al-karang'
export type ZoneId = 'carsi' | 'okul' | 'dispanser' | 'sarnic'
export interface SaveSlotData {
  slotId: string
  timestamp: number
  zone: ZoneId
  realm: WorldRealm
  playerPos: [number, number, number]
  health: number
  ammo: number
  inventory: string[]
  readDocs: string[]
  flags: Record<string, boolean | number | string>
}
export class GameState {
  zone: ZoneId = 'carsi'
  realm: WorldRealm = 'ak-yaruk'
  health = 100
  ammo = 0
  flashlight = true
  inventory = new Set<string>()
  readDocs = new Set<string>()
  tapes = new Set<string>()
  flags: SaveSlotData['flags'] = {}
}
