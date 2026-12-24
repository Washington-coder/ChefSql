import { useLayoutEffect, useRef, type ChangeEvent, type KeyboardEvent } from 'react'
import QueryHistory from './QueryHistory'
import SqlSuggestions from './SqlSuggestions'
import { tokenizeSql } from './sqlSyntax'
import { getSuggestionId, SUGGESTIONS_ID, useSqlAutocomplete } from './useSqlAutocomplete'
import './SqlEditor.css'

interface SqlEditorProps {
  onSubmit: (sql: string) => void
  value: string
  onChange: (value: string) => void
  placeholder?: string
  /** Consultas já executadas, da mais recente para a mais antiga. */
  history?: string[]
  autoFocus?: boolean
}

function renderHighlightedSql(sql: string) {
  return tokenizeSql(sql).map((token, index) => (
    <span key={index} className={token.type === 'plain' ? undefined : `sql-token--${token.type}`}>
      {token.value}
    </span>
  ))
}

function SqlEditor({
  onSubmit,
  value,
  onChange,
  placeholder = 'Escreva sua consulta SQL...',
  history = [],
  autoFocus = false,
}: SqlEditorProps) {
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const highlightRef = useRef<HTMLPreElement>(null)
  const typedCommandRef = useRef<HTMLSpanElement>(null)
  const suggestionsRef = useRef<HTMLUListElement>(null)

  const autocomplete = useSqlAutocomplete(value, onChange, inputRef)
  const { completion, activeIndex } = autocomplete
  const typedStart = completion?.start ?? value.length
  const typedEnd = completion?.end ?? value.length

  // O textarea não informa onde o cursor está na tela, mas a camada de destaque tem o mesmo texto.
  function placeSuggestions() {
    const typedCommand = typedCommandRef.current
    const suggestions = suggestionsRef.current
    if (typedCommand === null || suggestions === null) {
      return
    }
    const scrollTop = inputRef.current?.scrollTop ?? 0
    suggestions.style.setProperty('--typed-left', `${typedCommand.offsetLeft}px`)
    suggestions.style.top = `${typedCommand.offsetTop + typedCommand.offsetHeight - scrollTop}px`
  }

  useLayoutEffect(placeSuggestions)

  function handleChange(event: ChangeEvent<HTMLTextAreaElement>) {
    onChange(event.target.value)
    autocomplete.open(event.target.selectionStart)
  }

  function handleScroll() {
    const input = inputRef.current
    const highlight = highlightRef.current
    if (input === null || highlight === null) {
      return
    }
    highlight.scrollTop = input.scrollTop
    highlight.scrollLeft = input.scrollLeft
    placeSuggestions()
  }

  function handleSubmit() {
    if (value.trim().length === 0) {
      return
    }
    onSubmit(value)
  }

  function handleClear() {
    onChange('')
    inputRef.current?.focus()
  }

  function handleChooseHistory(sql: string) {
    onChange(sql)
    inputRef.current?.focus()
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
      event.preventDefault()
      autocomplete.close()
      handleSubmit()
      return
    }
    autocomplete.handleKeyDown(event)
  }

  return (
    <section className="pixel-panel sql-editor" aria-label="Editor de SQL">
      <div className="sql-editor__header">
        <label className="sql-editor__label" htmlFor="sql-editor-input">
          Editor SQL
        </label>
        <span className="sql-editor__hint" role="status">
          {completion === null ? 'Ctrl+Enter para executar' : 'Tab completa · Esc fecha'}
        </span>
      </div>
      <div className="sql-editor__body">
        <pre ref={highlightRef} className="sql-editor__highlight" aria-hidden="true">
          <code>
            {renderHighlightedSql(value.slice(0, typedStart))}
            <span ref={typedCommandRef}>
              {renderHighlightedSql(value.slice(typedStart, typedEnd))}
            </span>
            {renderHighlightedSql(value.slice(typedEnd))}
            {'\n'}
          </code>
        </pre>
        <textarea
          ref={inputRef}
          id="sql-editor-input"
          className="sql-editor__input"
          value={value}
          onChange={handleChange}
          onScroll={handleScroll}
          onKeyDown={handleKeyDown}
          onSelect={(event) => autocomplete.closeIfCursorMoved(event.currentTarget.selectionEnd)}
          onBlur={autocomplete.close}
          aria-autocomplete="list"
          aria-controls={completion === null ? undefined : SUGGESTIONS_ID}
          aria-activedescendant={activeIndex === null ? undefined : getSuggestionId(activeIndex)}
          placeholder={placeholder}
          autoFocus={autoFocus}
          spellCheck={false}
          autoCapitalize="off"
          autoComplete="off"
          autoCorrect="off"
        />
        {completion === null ? null : (
          <SqlSuggestions
            listRef={suggestionsRef}
            suggestions={completion.suggestions}
            activeIndex={activeIndex}
            onChoose={autocomplete.choose}
          />
        )}
      </div>
      <div className="sql-editor__actions">
        <QueryHistory queries={history} onChoose={handleChooseHistory} />
        <button type="button" className="pixel-button" onClick={handleClear}>
          Limpar
        </button>
        <button type="button" className="pixel-button pixel-button--primary" onClick={handleSubmit}>
          Executar
        </button>
      </div>
    </section>
  )
}

export default SqlEditor
