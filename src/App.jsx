import { useState, useEffect, useRef } from 'react'
import { GAME_STATE } from './GameState.js'
import { fetchNewGame, fetchGame, normaliseGame, fetchLeaderboard, sortEntries, submitScore } from './api.js'
import Board from './components/Board.jsx'
import GuessInput from './components/GuessInput.jsx'
import FoundSolutions from './components/FoundSolutions.jsx'
import SummaryResults from './components/SummaryResults.jsx'
import ChallengeList from './components/ChallengeList.jsx'
import AuthPanel from './components/AuthPanel.jsx'

export default function App() {
  const [gameState, setGameState] = useState(GAME_STATE.BEFORE)
  const [size, setSize] = useState(4)
  const [game, setGame] = useState(null)           // Game object from REST API
  const [challenge, setChallenge] = useState(null) // chosen from "Load Challenge"
  const [showChallenges, setShowChallenges] = useState(false)
  const [found, setFound] = useState([])
  const [elapsed, setElapsed] = useState(0)
  const [totalTime, setTotalTime] = useState(0)
  const [auth, setAuth] = useState(null)           // null = guest
  const [guestName, setGuestName] = useState('')
  const [saved, setSaved] = useState(false)
  const [rankMsg, setRankMsg] = useState('')
  const [error, setError] = useState('')
  const startRef = useRef(0)

  // Live clock while playing.
  useEffect(() => {
    if (gameState !== GAME_STATE.IN_PROGRESS) return
    const id = setInterval(() => setElapsed((Date.now() - startRef.current) / 1000), 250)
    return () => clearInterval(id)
  }, [gameState])

  async function start() {
    setError('')
    try {
      let g
      if (challenge) g = challenge.grid && challenge.solution_words ? normaliseGame(challenge) : await fetchGame(challenge.id)
      else g = await fetchNewGame(size)
      setGame(g)
      setFound([])
      setSaved(false)
      setRankMsg('')
      setElapsed(0)
      startRef.current = Date.now()
      setGameState(GAME_STATE.IN_PROGRESS)
    } catch (e) {
      setError('Could not load a game from the server: ' + e.message)
    }
  }

  function stop() {
    setTotalTime((Date.now() - startRef.current) / 1000)
    setGameState(GAME_STATE.ENDED)
  }

  async function saveScore() {
    const name = auth ? auth.username : guestName.trim()
    if (!name) return setError('Enter a nickname (or sign in) to save your score.')
    try {
      const body = { words_found_count: found.length, total_time_seconds: Math.round(totalTime) }
      if (auth) body.user_id = auth.userId
      else body.player_name = name
      await submitScore(game.id, body, auth?.token)
      setSaved(true)
      setError('')
      const entries = sortEntries(await fetchLeaderboard(game.id))
      const rank = entries.findIndex((e) => e.words_found_count === found.length && e.total_time_seconds === Math.round(totalTime)) + 1
      setRankMsg(rank ? `You are ranked #${rank} of ${entries.length} on this challenge!` : 'Score saved!')
    } catch (e) {
      setError('Could not save score: ' + e.message)
    }
  }

  const playing = gameState === GAME_STATE.IN_PROGRESS
  const ended = gameState === GAME_STATE.ENDED
  const missed = game ? game.solution_words.filter((w) => !found.includes(w)) : []

  return (
    <main className="app">
      <header>
        <h1>Bison Boggle</h1>
        <AuthPanel auth={auth} setAuth={setAuth} guestName={guestName} setGuestName={setGuestName} />
      </header>

      <div className="controls">
        {playing ? (
          <button className="primary" onClick={stop}>End game</button>
        ) : (
          <>
            <button className="primary" onClick={start}>{ended ? 'Start a new game' : 'Start'}</button>
            <button onClick={() => setShowChallenges(true)}>Load challenge</button>
            {!challenge && (
              <label>
                Grid size
                <select value={size} onChange={(e) => setSize(Number(e.target.value))}>
                  {[3, 4, 5, 6, 7, 8].map((n) => <option key={n} value={n}>{n} × {n}</option>)}
                </select>
              </label>
            )}
          </>
        )}
        {playing && <span className="clock">{elapsed.toFixed(1)}s</span>}
      </div>

      {challenge && !playing && (
        <p className="chosen">
          Challenge selected: <strong>{challenge.name || challenge.id}</strong>{' '}
          <button className="link" onClick={() => setChallenge(null)}>Use a random grid instead</button>
        </p>
      )}
      {error && <p className="msg bad">{error}</p>}

      {showChallenges && !playing && (
        <ChallengeList
          onClose={() => setShowChallenges(false)}
          onSelect={(g) => { setChallenge(g); setSize(g.size || size); setShowChallenges(false) }}
        />
      )}

      {playing && (
        <>
          <Board board={game.grid} />
          <GuessInput allSolutions={game.solution_words} foundSolutions={found} onCorrect={(w) => setFound([...found, w])} />
          <FoundSolutions headerText="Words you've found" words={found} />
        </>
      )}

      {ended && (
        <>
          <Board board={game.grid} />
          <SummaryResults words={found} total={game.solution_words.length} totalTime={totalTime} rankMsg={rankMsg} />
          {!saved && <button className="primary" onClick={saveScore}>Save my score</button>}
          <FoundSolutions headerText="Words you found" words={found} />
          <FoundSolutions headerText="Missed words" words={missed} />
        </>
      )}
    </main>
  )
}
