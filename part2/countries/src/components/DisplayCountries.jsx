import DisplayCountry from "./DisplayCountry"

const MAX_COUNTRIES = 10

const CountryLine = ({ country, handleShow }) => {
  return (
    <div>{country.name.common} <button onClick={() => handleShow(country)}>show</button></div>
  )
}

const DisplayCountries = ({ countries, handleShow }) => {
  const nCountries = countries.length
  if (nCountries > MAX_COUNTRIES) {
    return <div>Too many matches, specify another filter</div>
  }
  if (nCountries > 1) {
    return countries.map(
      country => <CountryLine key={country.name.common} country={country} handleShow={handleShow}/>)
  }
  const country = countries[0]
  return <DisplayCountry country={country} />
}

export default DisplayCountries
