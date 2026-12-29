import axios from "axios";
const baseUrl = 'https://api.openweathermap.org/data/2.5/weather?units=metric&q='

const getWeather = (capital, cca2) => {
  const api_key = import.meta.env.VITE_WEATHER_API_KEY
  return axios
    .get(`${baseUrl}${encodeURIComponent(capital)},${cca2}&appid=${api_key}`)
    .then(response => response.data)
}

export default {
  getWeather
}
