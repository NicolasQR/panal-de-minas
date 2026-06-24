import { generateHexGrid, getNeighborCoordinates } from './hexGrid'

function getRandomBeeIds(cells, beeCount, blockedIds = new Set()) {
  const availableCellIds = cells
    .map((cell) => cell.id)
    .filter((cellId) => !blockedIds.has(cellId))

  const shuffledIds = [...availableCellIds].sort(() => Math.random() - 0.5)
  const safeBeeCount = Math.min(beeCount, shuffledIds.length)

  return new Set(shuffledIds.slice(0, safeBeeCount))
}

function getSafeStartIds(cells, startCellId) {
  const cellMap = new Map(cells.map((cell) => [cell.id, cell]))
  const startCell = cellMap.get(startCellId)
  const safeIds = new Set()

  if (!startCell) {
    return safeIds
  }

  safeIds.add(startCell.id)

  getNeighborCoordinates(startCell).forEach((neighbor) => {
    safeIds.add(`${neighbor.q},${neighbor.r}`)
  })

  return safeIds
}

export function createEmptyGame(radius) {
  return generateHexGrid(radius).map((cell) => ({
    ...cell,
    hasBee: false,
    neighborBees: 0,
    isRevealed: false,
    isFlowered: false,
  }))
}

export function createGame(radius, beeCount, safeStartCellId = null) {
  const baseCells = generateHexGrid(radius)
  const blockedIds = safeStartCellId
    ? getSafeStartIds(baseCells, safeStartCellId)
    : new Set()

  const beeIds = getRandomBeeIds(baseCells, beeCount, blockedIds)

  return baseCells.map((cell) => {
    const neighborBees = getNeighborCoordinates(cell).filter((neighbor) =>
      beeIds.has(`${neighbor.q},${neighbor.r}`),
    ).length

    return {
      ...cell,
      hasBee: beeIds.has(cell.id),
      neighborBees,
      isRevealed: false,
      isFlowered: false,
    }
  })
}

export function toggleFlower(cells, cellId, maxFlowers = Infinity) {
  const currentFlowerCount = cells.filter(
    (cell) => cell.isFlowered && !cell.isRevealed,
  ).length

  return cells.map((cell) => {
    if (cell.id !== cellId || cell.isRevealed) {
      return cell
    }

    const wantsToAddFlower = !cell.isFlowered

    if (wantsToAddFlower && currentFlowerCount >= maxFlowers) {
      return cell
    }

    return {
      ...cell,
      isFlowered: !cell.isFlowered,
    }
  })
}

export function revealAllBees(cells) {
  return cells.map((cell) => {
    if (!cell.hasBee) {
      return cell
    }

    return {
      ...cell,
      isRevealed: true,
    }
  })
}

export function revealCellArea(cells, startCellId) {
  const cellMap = new Map(cells.map((cell) => [cell.id, cell]))
  const cellsToReveal = new Set()
  const queue = [startCellId]

  while (queue.length > 0) {
    const currentCellId = queue.shift()
    const currentCell = cellMap.get(currentCellId)

    if (
      !currentCell ||
      currentCell.isRevealed ||
      currentCell.isFlowered ||
      currentCell.hasBee ||
      cellsToReveal.has(currentCellId)
    ) {
      continue
    }

    cellsToReveal.add(currentCellId)

    if (currentCell.neighborBees === 0) {
      const neighbors = getNeighborCoordinates(currentCell)

      neighbors.forEach((neighbor) => {
        const neighborId = `${neighbor.q},${neighbor.r}`
        const neighborCell = cellMap.get(neighborId)

        if (
          neighborCell &&
          !neighborCell.isRevealed &&
          !neighborCell.isFlowered &&
          !neighborCell.hasBee
        ) {
          queue.push(neighborId)
        }
      })
    }
  }

  return cells.map((cell) => {
    if (!cellsToReveal.has(cell.id)) {
      return cell
    }

    return {
      ...cell,
      isRevealed: true,
    }
  })
}

export function hasPlayerWon(cells) {
  return cells.every((cell) => cell.hasBee || cell.isRevealed)
}

export function markAllBeesWithFlowers(cells) {
  return cells.map((cell) => {
    if (!cell.hasBee) {
      return cell
    }

    return {
      ...cell,
      isFlowered: true,
    }
  })
}