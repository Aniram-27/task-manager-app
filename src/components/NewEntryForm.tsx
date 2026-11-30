// src/components/NewEntryForm.tsx
import { useState, useRef, useEffect, type FormEvent } from 'react'

interface NewEntryFormProps {
  onAddEntry: (title: string, content: string) => void
}

export default function NewEntryForm({ onAddEntry }: NewEntryFormProps) {
  const [title, setTitle] = useState<string>('')
  const [content, setContent] = useState<string>('')
  const [mood, setMood] = useState<string>('Happy')
  // This flag tracks whether the user has clicked Save Entry at least once.
  const [submitted, setSubmitted] = useState(false)
  const [successMessage, setSuccessMessage] = useState<string>('')
  const timeoutRef = useRef<number | null>(null)

  // Store error in every render
  const titleError = title.trim() === '' ? 'Title is required.' : ''
  const contentError = content.trim() === '' ? 'Content is required.' : ''
  const isValid = titleError === '' && contentError === ''

  // Limpia el temporizador si el componente se desmonta antes de los 2 segundos
  useEffect(() => {
    return () => {
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current)
      }
    }
  }, [])

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitted(true)

    if (!isValid) return // ← guard clause: stop if invalid

    onAddEntry(title.trim(), content.trim())
    setTitle('')
    setContent('')
    setMood('Happy')
    setSubmitted(false) // ← reset so errors hide for the next entry

    // Muestra el mensaje de éxito durante 2000 ms (2 segundos)
    setSuccessMessage('Entry saved!')
    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current)
    }
    timeoutRef.current = window.setTimeout(() => {
      setSuccessMessage('')
    }, 2000)
  }

  return (
    <section>
      <form onSubmit={handleSubmit}>
        <div>
          <label htmlFor="entry-title">Title</label>
          <input
            id="entry-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            // Marca el campo como inválido para lectores de pantalla tras fallar el envío
            aria-invalid={submitted && titleError !== '' ? true : undefined}
            // Vincula el input con el texto de su mensaje de error por ID
            aria-describedby={submitted && titleError ? 'title-error' : undefined}
          />
          {/* Muestra el error debajo del input solo si ya se envió y hay error */}
          {submitted && titleError && (
            <strong id="title-error" role="alert">
              {titleError}
            </strong>
          )}
        </div>

        <div>
          <label htmlFor="entry-mood">Mood</label>
          <select
            id="entry-mood"
            value={mood}
            onChange={(e) => setMood(e.target.value)}
          >
            <option value="Happy">Happy</option>
            <option value="Frustrated">Frustrated</option>
            <option value="Curious">Curious</option>
          </select>
        </div>

        <div>
          <label htmlFor="entry-content">Content</label>
          <textarea
            id="entry-content"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            aria-invalid={submitted && contentError !== '' ? true : undefined}
            aria-describedby={
              submitted && contentError ? 'content-error' : undefined
            }
          />
          {/* Contador de caracteres en vivo debajo del textarea */}
          <small>{content.length} / 500 characters</small>
          {submitted && contentError && (
            <strong id="content-error" role="alert">
              {contentError}
            </strong>
          )}
        </div>

        {/* Deshabilita el botón solo después de intentar enviar con datos inválidos */}
        <button type="submit" disabled={submitted && !isValid}>
          Save Entry
        </button>
        {successMessage && <p role="status">{successMessage}</p>}
      </form>

      <div>
        <h3>Live Preview</h3>
        <article>
          <h4>{title || 'Untitled Entry'}</h4>
          <span>Mood: {mood}</span>
          <p>{content || 'Start typing to preview your entry...'}</p>
        </article>
      </div>
    </section>
  )
}