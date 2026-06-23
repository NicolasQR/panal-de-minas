const HEX_DIRECTIONS = [
  { q: 1, r: 0 },
  { q: 1, r: -1 },
  { q: 0, r: -1 },
  { q: -1, r: 0 },
  { q: -1, r: 1 },
  { q: 0, r: 1 },
]

export function generateHexGrid(radius) {
  const cells = []

  for (let q = -radius; q <= radius; q++) {
    const minR = Math.max(-radius, -q - radius)
    const maxR = Math.min(radius, -q + radius)

    for (let r = minR; r <= maxR; r++) {
      cells.push({
        q,
        r,
        id: `${q},${r}`,
      })
    }
  }

  return cells
}

export function axialToPixel(q, r, size) {
  const x = size * Math.sqrt(3) * (q + r / 2)
  const y = size * 1.5 * r

  return { x, y }
}

export function getHexPoints(size) {
  const points = []

  for (let i = 0; i < 6; i++) {
    const angleDegrees = 60 * i - 30
    const angleRadians = (Math.PI / 180) * angleDegrees

    const x = size * Math.cos(angleRadians)
    const y = size * Math.sin(angleRadians)

    points.push(`${x},${y}`)
  }

  return points.join(' ')
}

export function getNeighborCoordinates(cell) {
  return HEX_DIRECTIONS.map((direction) => ({
    q: cell.q + direction.q,
    r: cell.r + direction.r,
  }))
}