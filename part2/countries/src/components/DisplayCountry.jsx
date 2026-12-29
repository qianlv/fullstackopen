import { useEffect, useState } from "react"
import weatherService from "../services/weather"

const DisplayCountry = ({ country }) => {
  const [weather, setWeather] = useState(null)
  const capital = country.capital?.[0]

  useEffect(() => {
    if (!capital) return
    let ignore = false
    weatherService
      .getWeather(capital, country.cca2)
      .then(data => {
        if (!ignore) setWeather({ capital, data, failed: false })
      })
      .catch(() => {
        if (!ignore) setWeather({ capital, data: null, failed: true })
      })
    return () => { ignore = true }
  }, [country, capital])

  const currentWeather = weather?.capital === capital ? weather : null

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
      {capital && (
        <>
          <h1>Weather in {capital}</h1>
          {currentWeather === null ?
            <div>loading weather...</div>
            : currentWeather.failed ?
              <div>Weather unavailable</div>
              :
              <div>
                <div>Temperature {currentWeather.data.main.temp} Celsius</div>
                <img
                  src={`https://openweathermap.org/img/wn/${currentWeather.data.weather[0].icon}@2x.png`}
                  alt={currentWeather.data.weather[0].description}
                />
                <div>Wind {currentWeather.data.wind.speed} m/s</div>
              </div>
          }
        </>
      )}
    </>
  )
}

export default DisplayCountry
