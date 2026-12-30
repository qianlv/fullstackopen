const Filter = ({ searchName, handleSearchNameChange }) => {
  return (<div>
    filter show with <input value={searchName} onChange={handleSearchNameChange} />
  </div>
  )
}

export default Filter
