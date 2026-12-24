import type { RefObject } from 'react'
import { getSuggestionId, SUGGESTIONS_ID } from './useSqlAutocomplete'

interface SqlSuggestionsProps {
  listRef: RefObject<HTMLUListElement | null>
  suggestions: string[]
  activeIndex: number | null
  onChoose: (suggestion: string) => void
}

function SqlSuggestions({ listRef, suggestions, activeIndex, onChoose }: SqlSuggestionsProps) {
  return (
    <ul
      ref={listRef}
      id={SUGGESTIONS_ID}
      className="sql-editor__suggestions"
      role="listbox"
      aria-label="Sugestões de comandos"
      // Evita que o clique tire o foco do editor, o que fecharia a lista antes da escolha.
      onMouseDown={(event) => event.preventDefault()}
    >
      {suggestions.map((suggestion, index) => (
        <li
          key={suggestion}
          id={getSuggestionId(index)}
          className="sql-editor__suggestion"
          role="option"
          aria-selected={index === activeIndex}
          onClick={() => onChoose(suggestion)}
        >
          {suggestion}
        </li>
      ))}
    </ul>
  )
}

export default SqlSuggestions
