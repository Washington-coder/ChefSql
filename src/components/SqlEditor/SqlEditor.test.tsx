import { useState } from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, onTestFinished, vi } from 'vitest'
import SqlEditor from './SqlEditor'

function Harness({
  onSubmit = () => {},
  initialValue = '',
}: {
  onSubmit?: (sql: string) => void
  initialValue?: string
}) {
  const [value, setValue] = useState(initialValue)
  return <SqlEditor value={value} onChange={setValue} onSubmit={onSubmit} />
}

describe('SqlEditor', () => {
  it('renders the editor label and the action buttons', () => {
    render(<Harness />)

    expect(screen.getByLabelText('Editor SQL')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Confirmar' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Limpar' })).toBeInTheDocument()
  })

  it('calls onSubmit with the typed SQL when Confirmar is clicked', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()
    render(<Harness onSubmit={onSubmit} />)

    const input = screen.getByLabelText('Editor SQL')
    await user.type(input, 'SELECT * FROM geladeira')
    await user.click(screen.getByRole('button', { name: 'Confirmar' }))

    expect(onSubmit).toHaveBeenCalledTimes(1)
    expect(onSubmit).toHaveBeenCalledWith('SELECT * FROM geladeira')
  })

  it('submits the SQL with Ctrl+Enter', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()
    render(<Harness onSubmit={onSubmit} />)

    await user.type(screen.getByLabelText('Editor SQL'), 'SELECT 1')
    await user.keyboard('{Control>}{Enter}{/Control}')

    expect(onSubmit).toHaveBeenCalledWith('SELECT 1')
  })

  it('does not submit an empty SQL', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()
    render(<Harness onSubmit={onSubmit} />)

    await user.click(screen.getByRole('button', { name: 'Confirmar' }))

    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('clears the editor when Limpar is clicked', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()
    render(<Harness onSubmit={onSubmit} initialValue="SELECT 1" />)

    const input = screen.getByLabelText('Editor SQL')
    await user.click(screen.getByRole('button', { name: 'Limpar' }))

    expect(input).toHaveValue('')
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('renders Limpar before Confirmar', () => {
    render(<Harness />)

    const limpar = screen.getByRole('button', { name: 'Limpar' })
    const confirmar = screen.getByRole('button', { name: 'Confirmar' })

    expect(limpar.compareDocumentPosition(confirmar) & Node.DOCUMENT_POSITION_FOLLOWING).not.toBe(0)
  })

  it('renders highlighted tokens behind the textarea', async () => {
    const user = userEvent.setup()
    render(<Harness />)

    await user.type(screen.getByLabelText('Editor SQL'), 'SELECT nome FROM geladeira')

    const highlight = document.querySelector<HTMLElement>('.sql-editor__highlight')
    expect(highlight).not.toBeNull()
    expect(highlight?.textContent).toContain('SELECT nome FROM geladeira')

    const keywordToken = highlight?.querySelector('.sql-token--keyword')
    expect(keywordToken?.textContent).toBe('SELECT')
  })

  it('reflects an externally-provided value', () => {
    render(<Harness initialValue="SELECT 42" />)

    expect(screen.getByLabelText('Editor SQL')).toHaveValue('SELECT 42')
    expect(document.querySelector('.sql-editor__highlight')?.textContent).toContain('SELECT 42')
  })
})

describe('SqlEditor autocomplete', () => {
  async function typeSql(sql: string, onSubmit?: (sql: string) => void) {
    const user = userEvent.setup()
    render(<Harness onSubmit={onSubmit} />)
    const input = screen.getByLabelText<HTMLTextAreaElement>('Editor SQL')
    await user.type(input, sql)
    return { user, input }
  }

  function getSuggestions() {
    return screen.queryAllByRole('option').map((option) => option.textContent)
  }

  it('shows the matching commands while the player types', async () => {
    const { user, input } = await typeSql('s')
    expect(screen.getByRole('listbox', { name: 'Sugestões de comandos' })).toBeInTheDocument()
    expect(getSuggestions()).toEqual(['SELECT', 'SUM', 'SET'])

    await user.type(input, 'el')
    expect(getSuggestions()).toEqual(['SELECT'])

    await user.type(input, 'ect ')
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  })

  it('completes with Tab and keeps the focus in the editor', async () => {
    const { user, input } = await typeSql('sel')

    await user.keyboard('{Tab}')

    expect(input).toHaveValue('SELECT')
    expect(input).toHaveFocus()
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  })

  it('inserts the command as typed text so that Ctrl+Z can undo it', async () => {
    const execCommand = vi.fn(() => true)
    Object.assign(document, { execCommand })
    onTestFinished(() => void Reflect.deleteProperty(document, 'execCommand'))
    const { user, input } = await typeSql('SELECT * fr')

    await user.keyboard('{Tab}')

    expect(execCommand).toHaveBeenCalledWith('insertText', false, 'FROM')
    expect([input.selectionStart, input.selectionEnd]).toEqual([9, 11])
  })

  it('completes in the middle of the text and leaves the cursor after the command', async () => {
    const { user, input } = await typeSql('SELECT *  geladeira')
    input.setSelectionRange(9, 9)

    await user.keyboard('fr{Tab}')

    expect(input).toHaveValue('SELECT * FROM geladeira')
    expect(input.selectionStart).toBe(13)
  })

  it('chooses another suggestion with the arrows and Enter', async () => {
    const { user, input } = await typeSql('s')

    await user.keyboard('{ArrowDown}{ArrowDown}')
    const chosen = screen.getByRole('option', { name: 'SUM' })
    expect(chosen).toHaveAttribute('aria-selected', 'true')
    expect(input).toHaveAttribute('aria-activedescendant', chosen.id)
    await user.keyboard('{Enter}')

    expect(input).toHaveValue('SUM')
  })

  it('goes around the list with the arrows', async () => {
    const { user } = await typeSql('s')

    await user.keyboard('{ArrowUp}')
    expect(screen.getByRole('option', { selected: true })).toHaveTextContent('SET')

    await user.keyboard('{ArrowDown}')
    expect(screen.getByRole('option', { selected: true })).toHaveTextContent('SELECT')
  })

  it('breaks the line with Enter when no suggestion was chosen', async () => {
    const { input } = await typeSql('SELECT * FROM geladeira g{Enter}')

    expect(input).toHaveValue('SELECT * FROM geladeira g\n')
  })

  it('completes with a click', async () => {
    const { user, input } = await typeSql('s')

    await user.click(screen.getByRole('option', { name: 'SET' }))

    expect(input).toHaveValue('SET')
    expect(input).toHaveFocus()
  })

  it('closes with Escape and opens again when the player keeps typing', async () => {
    const { user, input } = await typeSql('s')

    await user.keyboard('{Escape}')
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
    expect(input).toHaveValue('s')

    await user.keyboard('e')
    expect(getSuggestions()).toEqual(['SELECT', 'SET'])
  })

  it('closes when the cursor moves away or the editor loses focus', async () => {
    const { user, input } = await typeSql('s')
    await user.keyboard('{ArrowLeft}')
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()

    await user.type(input, 'e')
    expect(screen.getByRole('listbox')).toBeInTheDocument()
    await user.click(document.body)
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  })

  it('lets Tab leave the editor when there are no suggestions', async () => {
    const { user, input } = await typeSql('SELECT ')

    await user.keyboard('{Tab}')

    expect(input).not.toHaveFocus()
    expect(input).toHaveValue('SELECT ')
  })

  it('submits what was typed with Ctrl+Enter, without completing', async () => {
    const onSubmit = vi.fn()
    const { user } = await typeSql('SELECT * FROM geladeira g', onSubmit)

    await user.keyboard('{Control>}{Enter}{/Control}')

    expect(onSubmit).toHaveBeenCalledWith('SELECT * FROM geladeira g')
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  })
})
