import { useState } from 'react'

const Button = ({ text, onClick }) => <button onClick={onClick}>{text}</button>
const DisplayAnecdotes = ({ text, vote }) => {
  return (
    <>
      <div>{text}</div>
      <div>has {vote} votes</div>
    </>
  )
}

const ANECDOTES = [
  "Premature optimization is the root of all evil.",
  "Adding manpower to a late software project makes it later!",
  "The first 90 percent of the code accounts for the first 90 percent of the development time. The remaining 10 percent of the code accounts for the other 90 percent of the development time.",
  "Any fool can write code that a computer can understand. Good programmers write code that humans can understand."
]

function App() {
  const [votes, setVotes] = useState(Array(ANECDOTES.length).fill(0))
  const [voteIndex, setVoteIndex] = useState(0)
  const incVote = () => {
    const next = [...votes]
    next[voteIndex] += 1
    setVotes(next)
  }
  const nextVote = () => {
    setVoteIndex(Math.floor(Math.random() * ANECDOTES.length))
  }
  let mostVoteIndex = 0
  votes.forEach((_, index) => {
    if (votes[index] > votes[mostVoteIndex]) {
      mostVoteIndex = index
    }
  })

  return (<>
    <h2>Anecdote of the day</h2>
    <DisplayAnecdotes text={ANECDOTES[voteIndex]} vote={votes[voteIndex]} />
    <Button text="vote" onClick={incVote} />
    <Button text='next anecdote' onClick={nextVote} />
    <h2>Anecdote with most votes</h2>
    <DisplayAnecdotes text={ANECDOTES[mostVoteIndex]} vote={votes[mostVoteIndex]} />
  </>)
}

export default App
