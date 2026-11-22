import { useState } from 'react'
import { Star } from 'lucide-react'

export default function RatingForm({ title = 'Kasih rating', onSubmit }) {
  const [score, setScore] = useState(0)
  const [comment, setComment] = useState('')

  return (
    <form
      className="mt-3 rounded-photo border border-border bg-cream p-4"
      onSubmit={(event) => {
        event.preventDefault()
        if (!score) return
        onSubmit({ skor: score, komentar: comment })
        setScore(0)
        setComment('')
      }}
    >
      <p className="label">{title}</p>

      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((value) => (
          <button
            key={value}
            type="button"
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
        value={comment}
        onChange={(event) => setComment(event.target.value)}
        placeholder="Ceritakan singkat pengalamanmu"
        className="field mt-2"
      />

      <button type="submit" disabled={!score} className="btn-primary mt-2">
        Kirim rating
      </button>
    </form>
  )
}
