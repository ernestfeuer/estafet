import { useState } from 'react'
import { Star } from 'lucide-react'

export default function RatingForm({ title = 'Kasih rating', onSubmit }) {
  const [saving, setSaving] = useState(false)
  const [score, setScore] = useState(0)
  const [comment, setComment] = useState('')

  return (
    <form
      className="mt-3 rounded-photo border border-border bg-cream p-4"
      onSubmit={async (event) => {
        event.preventDefault()
        if (!score || saving) return
        setSaving(true)
        try {
          await onSubmit({ skor: score, komentar: comment.trim() })
        } finally {
          setSaving(false)
        }
      }}
    >
      <p className="label">{title}</p>

      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((value) => (
          <button
            key={value}
            type="button"
            disabled={saving}
            aria-pressed={score === value}
            onClick={() => setScore(value)}
            aria-label={`Rating ${value} bintang`}
            className="flex h-11 w-11 items-center justify-center"
          >
            <Star
              size={24}
              strokeWidth={2}
              className={value <= score ? 'fill-lime text-forest' : 'text-border'}
            />
          </button>
        ))}
      </div>

      <input
        aria-label="Komentar ulasan"
        disabled={saving}
        value={comment}
        onChange={(event) => setComment(event.target.value)}
        placeholder="Ceritakan singkat pengalamanmu"
        className="field mt-2"
      />

      <button type="submit" disabled={!score || saving} className="btn-primary mt-2">
        Kirim rating
      </button>
    </form>
  )
}
