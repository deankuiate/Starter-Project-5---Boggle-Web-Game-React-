export default function SummaryResults({ words, total, totalTime, rankMsg }) {
  return (
    <section className="summary">
      <h2>Summary</h2>
      <p>Words found: <strong>{words.length}</strong> of {total}</p>
      <p>Total time: <strong>{totalTime.toFixed(2)} secs</strong></p>
      {rankMsg && <p className="rank">{rankMsg}</p>}
    </section>
  )
}
