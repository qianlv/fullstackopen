const ManyCountries = 10
const DisplayCountries = ({ countries }) => {
  const nCountries = countries.length
  if (nCountries > ManyCountries) {
    return <div>Too many matches, specify another filter</div>
  }
  if (nCountries > 1) {
    return countries.map(country => <div key={country.name.common}>{country.name.common}</div>)
  }
  const country = countries[0]
  return (
    <>
      <h1>{country.name.common}</h1>
      <div>Capital {country.capital?.join(', ') ?? 'N/A'}</div>
      <div>Area {country.area}</div>
      <h1>Languages</h1>
      {country.languages ? (
        <ul>
          {Object.entries(country.languages).map(([key, lang]) => <li key={key}>{lang}</li>)}
        </ul>
      ) : <div>N/A</div>}
      <img src={country.flags.png} alt={country.flags.alt ?? country.name.common} />
    </>
  )
}

export default DisplayCountries
