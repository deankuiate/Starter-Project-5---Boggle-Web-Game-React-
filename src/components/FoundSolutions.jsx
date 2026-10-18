export default function FoundSolutions({ headerText, words }) {
  return (
    <section className="words">
      {words.length > 0 && <h3>{headerText} ({words.length})</h3>}
      <ul>{words.map((w) => <li key={w}>{w}</li>)}</ul>
    </section>
  )
}
