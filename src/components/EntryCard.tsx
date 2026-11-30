import type { Entry } from "../types.ts"

interface EntryCardProps {
  entry: Entry;
}

export default function EntryCard({ entry }: EntryCardProps) {
  return (
    <article>
  <h3>{entry.title}</h3>
  <p>
    <time dateTime={entry.createdAt}>
      {new Date(entry.createdAt).toLocaleDateString()}
    </time>
    {' · '}
    {entry.mood}
  </p>
  <p>{entry.summary}</p>
  {entry.tags.length > 0 && (
    <p>
      {entry.tags.map((tag) => (
        <small key={tag}>{' '}#{tag}</small>
      ))}
    </p>
  )}
</article>
  )
}