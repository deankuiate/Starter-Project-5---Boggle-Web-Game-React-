export default function Board({ board }) {
  return (
    <div className="board" style={{ '--n': board.length }}>
      {board.flat().map((letter, i) => (
        <div className="tile" key={i}>{letter}</div>
      ))}
    </div>
  )
}
