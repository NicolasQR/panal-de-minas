function StartScreen({ onStart }) {
  return (
    <main className="app start-screen">
      <section className="start-card">
        <div className="start-title">
          <span className="start-bee-icon">🐝</span>
          <div>
            <p className="eyebrow">Buscaminas hexagonal</p>
            <h1>Panal de Minas</h1>
          </div>
        </div>

        <div className="mascot-area" aria-label="Pompón, mascota del panal">
          <div className="speech-bubble">
            ¡Cuidado! Hay abejas enojadas en el panal
          </div>

          <div className="pompon">
            <div className="pompon-wing left"></div>
            <div className="pompon-wing right"></div>

            <div className="pompon-body">
              <div className="pompon-stripe stripe-one"></div>
              <div className="pompon-stripe stripe-two"></div>

              <div className="pompon-face">
                <div className="pompon-eye"></div>
                <div className="pompon-eye"></div>
              </div>

              <div className="pompon-smile"></div>
            </div>
          </div>

          <p className="mascot-name">Pompón</p>
        </div>

        <button type="button" className="start-button" onClick={onStart}>
          Jugar
        </button>
      </section>
    </main>
  )
}

export default StartScreen