import { useEffect, useState } from 'react'
import { listGames, fetchLeaderboard, sortEntries } from '../api.js'

// "Load Challenge": lists saved games with their current high score.
export default function ChallengeList({ onSelect, onClose }) {
  const [items, setItems] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    (async () => {
      try {
        const games = await listGames()
        const withScores = await Promise.all(
          games.map(async (g) => {
            const best = sortEntries(await fetchLeaderboard(g.id))[0]
            return { game: g, best }
          })
        )
        setItems(withScores)
      } catch (e) {
        setError('Could not load challenges. Is the Django server running?')
      }
    })()
  }, [])

  return (
    <section className="challenges">
      <div className="row">
        <h3>Choose a challenge</h3>
        <button className="link" onClick={onClose}>Close</button>
      </div>
      {error && <p className="msg bad">{error}</p>}
      {!items && !error && <p>Loading…</p>}
      {items && items.length === 0 && <p>No challenges yet. Play a new game and save your score to create one.</p>}
      <ul>
        {items?.map(({ game, best }) => (
          <li key={game.id}>
            <button onClick={() => onSelect(game)}>
              <span>{game.name || `Grid ${game.size}x${game.size}`}</span>
              <span className="hs">
                {best
                  ? `High score: ${best.words_found_count} words in ${best.total_time_seconds}s`
                  : 'No scores yet'}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
