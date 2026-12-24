import { useEffect } from 'react'
import { PATIENCE_TICK_MS } from '../../game/config'

/** Conta o tempo só com a janela em foco, para não punir quem trocou de aba ou de programa. */
export function usePatienceTimer(onTick: (elapsedMs: number) => void): void {
  useEffect(() => {
    let isFocused = true
    const handleFocus = () => (isFocused = true)
    const handleBlur = () => (isFocused = false)
    const timer = setInterval(() => {
      if (isFocused && !document.hidden) {
        onTick(PATIENCE_TICK_MS)
      }
    }, PATIENCE_TICK_MS)

    window.addEventListener('focus', handleFocus)
    window.addEventListener('blur', handleBlur)
    return () => {
      clearInterval(timer)
      window.removeEventListener('focus', handleFocus)
      window.removeEventListener('blur', handleBlur)
    }
  }, [onTick])
}
