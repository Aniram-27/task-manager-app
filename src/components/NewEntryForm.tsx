
// Importamos los hooks de React necesarios y el tipo FormEvent para tipar el envío del formulario
import { useState, useRef, useEffect, type FormEvent } from 'react'
// Importamos el tipo Mood ('happy' | 'curious' | 'frustrated' | 'neutral')
import type { Mood } from '../types.ts'

// Definimos las props que recibe este componente desde su componente padre 
interface NewEntryFormProps {
  onAddEntry: (title: string, content: string, mood: Mood, tags: string[]) => void
}

export default function NewEntryForm({ onAddEntry }: NewEntryFormProps) {
  const [title, setTitle] = useState<string>('') // Guarda el texto del título
  const [content, setContent] = useState<string>('') // Guarda el contenido principal
  const [mood, setMood] = useState<Mood>('neutral') // Guarda el estado de ánimo (por defecto 'neutral')
  const [tagsInput, setTagsInput] = useState<string>('') // Guarda el texto crudo de las etiquetas separadas por comas

  // Indica si el usuario ya intentó pulsar "Save Entry" al menos una vez (para no mostrar errores antes de tiempo)
  const [submitted, setSubmitted] = useState<boolean>(false)
  // Guarda el mensaje temporal de confirmación ("Entry saved!") tras guardar correctamente
  const [successMessage, setSuccessMessage] = useState<string>('')
  // Guarda el ID del temporizador (setTimeout) entre renderizados sin provocar re-renders
  const timeoutRef = useRef<number | null>(null)

  // Comprueba si el título o el contenido están vacíos (ignorando espacios en blanco con .trim())
  const titleError = title.trim() === '' ? 'Title is required.' : ''
  const contentError = content.trim() === '' ? 'Content is required.' : ''
  // El formulario solo es válido si ambos mensajes de error están vacíos
  const isValid = titleError === '' && contentError === ''

  // Si el componente se desmonta antes de que pasen los 2 segundos del mensaje de éxito,
  // cancelamos el temporizador para evitar fugas de memoria o errores en consola
  useEffect(() => {
    return () => {
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current)
      }
    }
  }, [])

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    // Evita que el navegador recargue la página al enviar el formulario
    event.preventDefault()
    // Marca que ya hubo un intento de envío para activar la visualización de errores si los hay
    setSubmitted(true)

    // Cláusula de guarda: si hay algún error de validación, detenemos la ejecución aquí
    if (!isValid) return

    // Transforma el string de etiquetas (ej. "React, CSS, ") en un array limpio: ['react', 'css']
    const tags = tagsInput
      .split(',') // 1. Divide el texto por cada coma en un array
      .map((t) => t.trim().toLowerCase()) // 2. Quita espacios extra y pasa todo a minúsculas
      .filter((t) => t !== '') // 3. Elimina elementos vacíos (por ejemplo, si hubo dos comas seguidas)

    // Envía los datos listos al componente padre
    onAddEntry(title.trim(), content.trim(), mood, tags)

    // Reinicia todos los campos del formulario a sus valores iniciales
    setTitle('')
    setContent('')
    setMood('neutral')
    setTagsInput('')
    setSubmitted(false) // Oculta los errores para la siguiente entrada

    // Muestra el mensaje de éxito y programa su borrado automático tras 2000 ms (2 segundos)
    setSuccessMessage('Entry saved!')
    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current) // Reinicia el contador si ya había uno activo
    }
    timeoutRef.current = window.setTimeout(() => {
      setSuccessMessage('')
    }, 2000)
  }

  // Calcula las etiquetas formateadas en tiempo real para mostrarlas en la vista previa
  const previewTags = tagsInput
    .split(',')
    .map((t) => t.trim().toLowerCase())
    .filter((t) => t !== '')

  return (
    <section>
      {/* Formulario principal conectado a handleSubmit */}
      <form onSubmit={handleSubmit}>
        {/* CAMPO 1: TÍTULO */}
        <div>
          <label htmlFor="entry-title">Title</label>
          <input
            id="entry-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            // Atributos ARIA para lectores de pantalla: indican si el campo es inválido y qué ID tiene su error
            aria-invalid={submitted && titleError !== '' ? true : undefined}
            aria-describedby={submitted && titleError ? 'title-error' : undefined}
          />
          {/* Solo muestra el mensaje de error si el usuario ya intentó enviar y el campo es inválido */}
          {submitted && titleError && (
            <strong id="title-error" role="alert">
              {titleError}
            </strong>
          )}
        </div>

        {/* CAMPO 2: ESTADO DE ÁNIMO (MOOD) */}
        <div>
          <label htmlFor="entry-mood">Mood</label>
          <select
            id="entry-mood"
            value={mood}
            // Convertimos (cast) el string del evento al tipo estricto Mood
            onChange={(e) => setMood(e.target.value as Mood)}
          >
            <option value="neutral">Neutral</option>
            <option value="happy">Happy</option>
            <option value="curious">Curious</option>
            <option value="frustrated">Frustrated</option>
          </select>
        </div>

        {/* CAMPO 3: ETIQUETAS (TAGS) */}
        <div>
          <label htmlFor="entry-tags">Tags</label>
          <input
            id="entry-tags"
            type="text"
            value={tagsInput}
            onChange={(e) => setTagsInput(e.target.value)}
            placeholder="e.g. react, routing, css"
          />
        </div>

        {/* CAMPO 4: CONTENIDO */}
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
          {/* Contador dinámico de caracteres */}
          <small>{content.length} / 500 characters</small>
          {submitted && contentError && (
            <strong id="content-error" role="alert">
              {contentError}
            </strong>
          )}
        </div>

        {/* BOTÓN DE ENVÍO Y MENSAJE DE CONFIRMACIÓN */}
        {/* Se deshabilita únicamente tras un intento fallido hasta que se corrijan los errores */}
        <button type="submit" disabled={submitted && !isValid}>
          Save Entry
        </button>
        {/* role="status" anuncia el mensaje de éxito de forma accesible sin interrumpir al usuario */}
        {successMessage && <p role="status">{successMessage}</p>}
      </form>

      {/* VISTA PREVIA EN VIVO (se actualiza automáticamente con cada pulsación de tecla) */}
      <div>
        <h3>Live Preview</h3>
        <article>
          {/* Si title está vacío, muestra el texto alternativo 'Untitled Entry' */}
          <h4>{title || 'Untitled Entry'}</h4>
          <span>Mood: {mood}</span>
          {/* Renderiza las etiquetas con '#' solo si el usuario ha escrito al menos una */}
          {previewTags.length > 0 && (
            <p>Tags: {previewTags.map((tag) => `#${tag}`).join(' ')}</p>
          )}
          <p>{content || 'Start typing to preview your entry...'}</p>
        </article>
      </div>
    </section>
  )
}