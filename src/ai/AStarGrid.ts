export type Cell = [number, number]
export class AStarGrid {
  // Costs >= 1 for traversable tiles. Infinity for walls and locked doors.
  constructor(
    readonly width: number,
    readonly height: number,
    readonly cost: (x: number, z: number) => number,
  ) {}
  find(start: Cell, goal: Cell): Cell[] {
    const index = ([x, z]: Cell) => z * this.width + x
    const tile = (i: number): Cell => [i % this.width, Math.floor(i / this.width)]
    const weight = ([x, z]: Cell) =>
      x >= 0 && z >= 0 && x < this.width && z < this.height ? Math.max(1, this.cost(x, z)) : Infinity
    if (!isFinite(weight(start)) || !isFinite(weight(goal))) return []
    const a = index(start),
      b = index(goal),
      open = new Set([a]),
      parent = new Map<number, number>()
    const dist = new Map([[a, 0]]),
      f = new Map([[a, 0]])
    while (open.size) {
      let cur = -1,
        best = Infinity
      for (const i of open)
        if (f.get(i)! < best) {
          cur = i
          best = f.get(i)!
        }
      if (cur === b) {
        const path = [tile(cur)]
        while (cur !== a) {
          cur = parent.get(cur)!
          path.push(tile(cur))
        }
        return path.reverse()
      }
      open.delete(cur)
      const [x, z] = tile(cur)
      for (const [u, v] of [
        [x - 1, z],
        [x + 1, z],
        [x, z - 1],
        [x, z + 1],
      ]) {
        const n = index([u, v]),
          d = dist.get(cur)! + weight([u, v])
        if (d >= (dist.get(n) ?? Infinity)) continue
        dist.set(n, d)
        parent.set(n, cur)
        open.add(n)
        f.set(n, d + Math.abs(goal[0] - u) + Math.abs(goal[1] - v))
      }
    }
    return []
  }
}
