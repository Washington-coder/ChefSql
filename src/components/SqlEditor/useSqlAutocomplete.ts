import { useState, type KeyboardEvent, type RefObject } from 'react'
import { findCompletion } from './sqlAutocomplete'

export const SUGGESTIONS_ID = 'sql-editor-suggestions'

export function getSuggestionId(index: number): string {
  return `${SUGGESTIONS_ID}-${index}`
}

export function useSqlAutocomplete(
  value: string,
  onChange: (value: string) => void,
  inputRef: RefObject<HTMLTextAreaElement | null>,
) {
  const [cursor, setCursor] = useState<number | null>(null)
  const [activeIndex, setActiveIndex] = useState<number | null>(null)
  const completion = cursor === null ? null : findCompletion(value, cursor)

  function open(typingPosition: number) {
    setCursor(typingPosition)
    setActiveIndex(null)
  }

  function close() {
    setCursor(null)
    setActiveIndex(null)
  }

  function closeIfCursorMoved(position: number) {
    setCursor((current) => (current === position ? current : null))
  }

  function choose(suggestion: string) {
    const input = inputRef.current
    if (input === null || completion === null) {
      return
    }
    input.setSelectionRange(completion.start, completion.end)
    // execCommand é antigo, mas só ele insere como digitação e mantém o Ctrl+Z funcionando.
    const wasTyped = document.execCommand?.('insertText', false, suggestion) ?? false
    if (!wasTyped) {
      input.setRangeText(suggestion, completion.start, completion.end, 'end')
      onChange(input.value)
    }
    close()
  }

  function handleKeyDown(event: KeyboardEvent) {
    if (completion === null) {
      return
    }
    const { suggestions } = completion
    const lastIndex = suggestions.length - 1

    if (event.key === 'ArrowDown') {
      setActiveIndex(activeIndex === null || activeIndex === lastIndex ? 0 : activeIndex + 1)
    } else if (event.key === 'ArrowUp') {
      setActiveIndex(activeIndex === null || activeIndex === 0 ? lastIndex : activeIndex - 1)
    } else if (event.key === 'Tab' && !event.shiftKey) {
      choose(suggestions[activeIndex ?? 0])
    } else if (event.key === 'Enter' && activeIndex !== null) {
      // Sem escolha feita, o Enter quebra a linha: senão um apelido como "g" viraria GROUP BY.
      choose(suggestions[activeIndex])
    } else if (event.key === 'Escape') {
      close()
    } else {
      return
    }
    event.preventDefault()
  }

  return { completion, activeIndex, open, close, closeIfCursorMoved, choose, handleKeyDown }
}
