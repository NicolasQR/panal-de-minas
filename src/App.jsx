import { useEffect, useState } from 'react'
import HexBoard from './components/HexBoard'
import StartScreen from './components/StartScreen'
import './App.css'

const difficulties = [
  {
    id: 'easy',
    name: 'Fácil',
    description: 'Para calentar motores',
    bees: 8,
    radius: 4,
  },
  {
    id: 'medium',
    name: 'Medio',
    description: 'El panal se pone serio',
    bees: 16,
    radius: 5,
  },
  {
    id: 'hard',
    name: 'Difícil',
    description: 'Modo abeja valiente',
    bees: 28,
    radius: 6,
  },
]

const STATS_STORAGE_KEY = 'panal-de-minas-stats'

const emptyDifficultyStats = {
  wins: 0,
  losses: 0,
  currentStreak: 0,
  bestStreak: 0,
}

function createEmptyStats() {
  return difficulties.reduce((stats, difficulty) => {
    stats[difficulty.id] = { ...emptyDifficultyStats }
    return stats
  }, {})
}

function loadStats() {
  try {
    const savedStats = localStorage.getItem(STATS_STORAGE_KEY)

    if (!savedStats) {
      return createEmptyStats()
    }

    return {
      ...createEmptyStats(),
      ...JSON.parse(savedStats),
    }
  } catch {
    return createEmptyStats()
  }
}

function App() {
  const [screen, setScreen] = useState('start')
  const [selectedDifficulty, setSelectedDifficulty] = useState(difficulties[0])
  const [mode, setMode] = useState('reveal')
  const [gameId, setGameId] = useState(0)
  const [flowerCount, setFlowerCount] = useState(0)
  const [stats, setStats] = useState(() => loadStats())

  const currentStats = stats[selectedDifficulty.id] ?? emptyDifficultyStats

  useEffect(() => {
    localStorage.setItem(STATS_STORAGE_KEY, JSON.stringify(stats))
  }, [stats])

  function handleGameEnd(result) {
    const difficultyId = selectedDifficulty.id

    setStats((currentStats) => {
      const difficultyStats = currentStats[difficultyId] ?? {
        ...emptyDifficultyStats,
      }

      const updatedStats =
        result === 'won'
          ? {
              ...difficultyStats,
              wins: difficultyStats.wins + 1,
              currentStreak: difficultyStats.currentStreak + 1,
              bestStreak: Math.max(
                difficultyStats.bestStreak,
                difficultyStats.currentStreak + 1,
              ),
            }
          : {
              ...difficultyStats,
              losses: difficultyStats.losses + 1,
              currentStreak: 0,
            }

      return {
        ...currentStats,
        [difficultyId]: updatedStats,
      }
    })
  }

  if (screen === 'start') {
    return <StartScreen onStart={() => setScreen('game')} />
  }

  return (
    <main className="app">
      <section className="hero-card">
        <div className="title-block">
          <span className="bee-icon">🐝</span>
          <div>
            <p className="eyebrow">Buscaminas hexagonal</p>
            <h1>Panal de Minas</h1>
            <p className="subtitle">
              Evita las abejas enojadas, marca sospechas con flores y limpia el panal con calma.
            </p>
          </div>
        </div>

        <div className="difficulty-panel">
          <div className="difficulty-header">
            <p className="section-label">Elige la dificultad</p>
            <span className="selected-difficulty">
              Actual: {selectedDifficulty.name}
            </span>
          </div>

          <div className="difficulty-options">
            {difficulties.map((difficulty) => (
              <button
                key={difficulty.id}
                type="button"
                className={
                  selectedDifficulty.id === difficulty.id
                    ? 'difficulty-card active'
                    : 'difficulty-card'
                }
                onClick={() => {
                  setSelectedDifficulty(difficulty)
                  setFlowerCount(0)
                  setMode('reveal')
                  setGameId((currentGameId) => currentGameId + 1)
                }}
              >
                <strong>{difficulty.name}</strong>
                <span>{difficulty.description}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="stats-summary">
          <div>
            <span>Victorias</span>
            <strong>{currentStats.wins}</strong>
          </div>

          <div>
            <span>Derrotas</span>
            <strong>{currentStats.losses}</strong>
          </div>

          <div>
            <span>Racha</span>
            <strong>{currentStats.currentStreak}</strong>
          </div>

          <div>
            <span>Mejor racha</span>
            <strong>{currentStats.bestStreak}</strong>
          </div>
        </div>

        <div className="game-shell">
          <div className="game-toolbar">
            <div className="stat-card">
              <span>Abejas</span>
              <strong>{selectedDifficulty.bees}</strong>
            </div>

            <div className="mode-switch" aria-label="Modo de juego">
              <button
                type="button"
                className={mode === 'reveal' ? 'mode-option active' : 'mode-option'}
                aria-pressed={mode === 'reveal'}
                onClick={() => setMode('reveal')}
              >
                👀 Revelar
              </button>

              <button
                type="button"
                className={mode === 'flower' ? 'mode-option active' : 'mode-option'}
                aria-pressed={mode === 'flower'}
                onClick={() => setMode('flower')}
              >
                🌼 Flor
              </button>
            </div>

            <div className="stat-card">
              <span>Flores</span>
              <strong>
                {flowerCount} / {selectedDifficulty.bees}
              </strong>
            </div>
          </div>

          <HexBoard
            radius={selectedDifficulty.radius}
            beeCount={selectedDifficulty.bees}
            mode={mode}
            gameId={gameId}
            onFlowerCountChange={setFlowerCount}
            onGameEnd={handleGameEnd}
          />

          <div className="actions">
            <button
              type="button"
              className="primary-button"
              onClick={() => {
                setFlowerCount(0)
                setGameId((currentGameId) => currentGameId + 1)
              }}
            >
              Nueva partida
            </button>
          </div>
        </div>
      </section>
    </main>
  )
}

export default App