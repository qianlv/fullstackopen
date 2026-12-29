import { useEffect, useState } from "react"
import countryService from "./services/countries"
import DisplayCountries from "./components/DisplayCountries"

const App = () => {
  const [countries, setCountries] = useState(null)
  const [filterCountry, setFilterCountry] = useState('')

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
  }

  const showCountries = filterCountry !== '' ? countries.filter(country => country.name.common.toLowerCase().includes(filterCountry.toLowerCase())) : []

  return (<>
    <div>
      find countries
      <input value={filterCountry} onChange={handleFilterCountryChange} />
    </div>
    {
      showCountries.length > 0 ?
        <DisplayCountries countries={showCountries} />
        :
        <></>
    }
  </>)

}

export default App
