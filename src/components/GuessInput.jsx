import { useState } from 'react'

export default function GuessInput({ allSolutions, foundSolutions, onCorrect }) {
  const [input, setInput] = useState('')
  const [msg, setMsg] = useState({ text: 'Make your first guess!', kind: '' })

  function evaluate() {
    const word = input.trim().toUpperCase()
    if (!word) return
    if (foundSolutions.includes(word)) setMsg({ text: `${word} has already been found!`, kind: 'warn' })
    else if (allSolutions.includes(word)) {
      onCorrect(word)
      setMsg({ text: `${word} is correct!`, kind: 'ok' })
    } else setMsg({ text: `${word} is not a valid word.`, kind: 'bad' })
    setInput('')
  }

  return (
    <div className="guess">
      <p className={`msg ${msg.kind}`} aria-live="polite">{msg.text}</p>
      <input
        value={input}
        autoFocus
        placeholder="Type a word, press Enter"
        onChange={(e) => setInput(e.target.value.toUpperCase())}
        onKeyDown={(e) => e.key === 'Enter' && evaluate()}
      />
    </div>
  )
}
