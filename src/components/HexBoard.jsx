import { useEffect, useMemo, useRef, useState } from 'react'
import { axialToPixel, getHexPoints } from '../logic/hexGrid'
import {
  createEmptyGame,
  createGame,
  hasPlayerWon,
  markAllBeesWithFlowers,
  revealAllBees,
  revealCellArea,
  toggleFlower,
} from '../logic/gameLogic'

const CELL_SIZE = 30

function HexBoard({ radius, beeCount, mode, gameId, onFlowerCountChange, onGameEnd }) {
  const [cells, setCells] = useState(() => createEmptyGame(radius))
  const [gameStatus, setGameStatus] = useState('playing')
  const [hasStarted, setHasStarted] = useState(false)
  const hasReportedResultRef = useRef(false)

  useEffect(() => {
    setCells(createEmptyGame(radius))
    setGameStatus('playing')
    setHasStarted(false)
    hasReportedResultRef.current = false
  }, [radius, gameId])

  useEffect(() => {
    const flowerCount = cells.filter(
      (cell) => cell.isFlowered && !cell.isRevealed,
    ).length

    onFlowerCountChange?.(flowerCount)
  }, [cells, onFlowerCountChange])

  const positionedCells = useMemo(
    () =>
      cells.map((cell) => {
        const position = axialToPixel(cell.q, cell.r, CELL_SIZE)

        return {
          ...cell,
          ...position,
        }
      }),
    [cells],
  )

  const boardBounds = useMemo(() => {
    const padding = CELL_SIZE * 2

    const xValues = positionedCells.map((cell) => cell.x)
    const yValues = positionedCells.map((cell) => cell.y)

    const minX = Math.min(...xValues) - padding
    const maxX = Math.max(...xValues) + padding
    const minY = Math.min(...yValues) - padding
    const maxY = Math.max(...yValues) + padding

    return {
      minX,
      minY,
      width: maxX - minX,
      height: maxY - minY,
    }
  }, [positionedCells])

  function finishGame(result) {
    if (hasReportedResultRef.current) {
      return
    }

    hasReportedResultRef.current = true
    setGameStatus(result)
    onGameEnd?.(result)
  }

  function handleCellClick(clickedCell) {
    if (gameStatus !== 'playing') {
      return
    }

    if (mode === 'flower') {
      if (!hasStarted) {
        return
      }

      setCells((currentCells) => toggleFlower(currentCells, clickedCell.id, beeCount))
      return
    }

    if (!hasStarted) {
      const freshCells = createGame(radius, beeCount, clickedCell.id)
      const nextCells = revealCellArea(freshCells, clickedCell.id)

      setCells(nextCells)
      setHasStarted(true)

      if (hasPlayerWon(nextCells)) {
        finishGame('won')
        setCells(markAllBeesWithFlowers(nextCells))
        return
      }
      return
    }

    setCells((currentCells) => {
      const currentCell = currentCells.find((cell) => cell.id === clickedCell.id)

      if (!currentCell || currentCell.isRevealed || currentCell.isFlowered) {
        return currentCells
      }

      if (currentCell.hasBee) {
        finishGame('lost')
        return revealAllBees(currentCells)
      }

      const nextCells = revealCellArea(currentCells, currentCell.id)

      if (hasPlayerWon(nextCells)) {
        finishGame('won')
        return markAllBeesWithFlowers(nextCells)
      }

      return nextCells
    })
  }

const statusMessage =
  gameStatus === 'won'
    ? '¡Limpiaste el panal completo! ✨'
    : gameStatus === 'lost'
      ? '¡Ay! Te picó una abeja 🐝'
      : hasStarted
        ? 'Elige con calma. Las flores marcan sospechas 🌼'
        : 'Toca una celda para abrir una zona segura ✨'

  return (
    <section className="board-preview" aria-label="Tablero de Panal de Minas">
      <p className={`game-message ${gameStatus}`}>{statusMessage}</p>

      <svg
        className="hex-board"
        viewBox={`${boardBounds.minX} ${boardBounds.minY} ${boardBounds.width} ${boardBounds.height}`}
        role="img"
        aria-label="Panal hexagonal"
      >
        <defs>
          <linearGradient id="hiddenHoney" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffe082" />
            <stop offset="100%" stopColor="#d88912" />
          </linearGradient>

          <linearGradient id="revealedCream" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fff8df" />
            <stop offset="100%" stopColor="#f4d99a" />
          </linearGradient>

          <linearGradient id="flowerHoney" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fff1a8" />
            <stop offset="100%" stopColor="#e9a72f" />
          </linearGradient>

          <linearGradient id="angryBee" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffb6a0" />
            <stop offset="100%" stopColor="#d94830" />
          </linearGradient>
        </defs>

        {positionedCells.map((cell) => {
          const shouldShowFlower = cell.isFlowered && !cell.isRevealed
          const shouldShowBee = cell.isRevealed && cell.hasBee
          const shouldShowNumber =
            cell.isRevealed && !cell.hasBee && cell.neighborBees > 0

          let tileFill = 'url(#hiddenHoney)'

            if (cell.isRevealed && cell.hasBee) {
            tileFill = 'url(#angryBee)'
            } else if (cell.isRevealed) {
            tileFill = 'url(#revealedCream)'
            } else if (cell.isFlowered) {
            tileFill = 'url(#flowerHoney)'
            }

          return (
            <g
              key={cell.id}
              className={[
                'hex-cell-svg',
                cell.isRevealed ? 'revealed' : '',
                cell.isFlowered ? 'flowered' : '',
                cell.hasBee && cell.isRevealed ? 'bee-cell' : '',
              ].join(' ')}
              transform={`translate(${cell.x}, ${cell.y})`}
              role="button"
              tabIndex="0"
              aria-label={`Casilla q ${cell.q}, r ${cell.r}`}
              onPointerUp={(event) => {
                event.preventDefault()
                handleCellClick(cell)
              }}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault()
                  handleCellClick(cell)
                }
              }}
            >
            <polygon
                className="hex-tile"
                points={getHexPoints(CELL_SIZE)}
                fill={tileFill}
            />

            {shouldShowFlower && (
                <text className="hex-icon" textAnchor="middle" dominantBaseline="central">
                🌼
                </text>
            )}

              {shouldShowBee && (
                <text className="hex-icon" textAnchor="middle" dominantBaseline="central">
                  🐝
                </text>
              )}

              {shouldShowNumber && (
                <text className="hex-number" textAnchor="middle" dominantBaseline="central">
                  {cell.neighborBees}
                </text>
              )}
            </g>
          )
        })}
      </svg>
    </section>
  )
}

export default HexBoard