import { useEffect, useState } from "react"
import countryService from "./services/countries"
import DisplayCountries from "./components/DisplayCountries"
import DisplayCountry from "./components/DisplayCountry"

const App = () => {
  const [countries, setCountries] = useState(null)
  const [filterCountry, setFilterCountry] = useState('')
  const [showCountry, setShowCountry] = useState(null)

  useEffect(() => {
    countryService.getAll().then((initialCountries) => {
      setCountries(initialCountries)
    })
  }, [])

  if (countries === null) {
    return (<></>)
  }

  const handleFilterCountryChange = (event) => {
    setFilterCountry(event.target.value)
    setShowCountry(null)
  }

  const handleShowCountry = (country) => {
    setShowCountry(country)
  }

  const showCountries = filterCountry !== '' ? countries.filter(country => country.name.common.toLowerCase().includes(filterCountry.toLowerCase())) : []

  return (<>
    <div>
      find countries
      <input value={filterCountry} onChange={handleFilterCountryChange} />
    </div>
    {
      showCountries.length > 0 ?
        <DisplayCountries countries={showCountries} handleShow={handleShowCountry} />
        :
        <></>
    }
    {
      showCountry !== null ?
        <DisplayCountry country={showCountry} />
        : <></>
    }
  </>)

}

export default App
