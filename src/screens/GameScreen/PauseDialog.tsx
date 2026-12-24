interface PauseDialogProps {
  onResume: () => void
  onExit: () => void
}

function PauseDialog({ onResume, onExit }: PauseDialogProps) {
  return (
    <div
      className="game-screen__overlay"
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          onResume()
        }
      }}
    >
      <div
        className="pixel-panel game-screen__dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="pause-title"
      >
        <h2 id="pause-title" className="game-screen__dialog-title">
          Cozinha pausada
        </h2>
        <p>Os clientes esperam sem perder a paciência. Sair agora recomeça o dia do zero.</p>
        <div className="game-screen__dialog-actions">
          <button type="button" className="pixel-button" onClick={onExit}>
            Sair do dia
          </button>
          <button
            type="button"
            className="pixel-button pixel-button--primary"
            onClick={onResume}
            autoFocus
          >
            Continuar
          </button>
        </div>
      </div>
    </div>
  )
}

export default PauseDialog
