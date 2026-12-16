import type { SaveSlotData } from '../core/GameState'
export interface ChapterSave extends SaveSlotData {
  version: 1
  yaw: number
  light: boolean
  radio: boolean
  tapes: string[]
  enemyPos: [number, number, number]
  enemyHp: number
}
export class SaveSystem {
  private connection?: IDBDatabase
  private async open() {
    if (this.connection) return this.connection
    return new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open('karasagun', 1)
      request.onupgradeneeded = () => request.result.createObjectStore('slots', { keyPath: 'slotId' })
      request.onerror = () => reject(request.error)
      request.onsuccess = () => {
        this.connection = request.result
        this.connection.onversionchange = () => this.dispose()
        resolve(request.result)
      }
    })
  }
  async read(): Promise<ChapterSave | undefined> {
    const db = await this.open()
    return new Promise((resolve, reject) => {
      const r = db.transaction('slots').objectStore('slots').get('han')
      r.onsuccess = () => resolve(r.result?.version === 1 ? r.result : undefined)
      r.onerror = () => reject(r.error)
    })
  }
  async write(save: ChapterSave) {
    const db = await this.open()
    return new Promise<void>((resolve, reject) => {
      const tx = db.transaction('slots', 'readwrite')
      tx.oncomplete = () => resolve()
      tx.onabort = () => reject(tx.error)
      tx.objectStore('slots').put(save)
    })
  }
  dispose() {
    this.connection?.close()
    this.connection = undefined
  }
}
