const DEFAULT_CITY = "Chennai";

const WMO_CODES = {
  0: "Clear sky",
  1: "Mainly clear",
  2: "Partly cloudy",
  3: "Overcast",
  45: "Foggy",
  48: "Depositing rime fog",
  51: "Light drizzle",
  53: "Moderate drizzle",
  55: "Dense drizzle",
  61: "Slight rain",
  63: "Moderate rain",
  65: "Heavy rain",
  71: "Slight snow",
  73: "Moderate snow",
  75: "Heavy snow",
  80: "Slight rain showers",
  81: "Moderate rain showers",
  82: "Violent rain showers",
  95: "Thunderstorm",
};

// DOM references
const searchForm = document.getElementById("search-form");
const cityInput = document.getElementById("city-input");
const statusMessage = document.getElementById("status-message");
const weatherCard = document.getElementById("weather-card");

const cityNameEl = document.getElementById("city-name");
const conditionEl = document.getElementById("weather-condition");
const temperatureEl = document.getElementById("temperature");
const humidityEl = document.getElementById("humidity");
const windSpeedEl = document.getElementById("wind-speed");
const feelsLikeEl = document.getElementById("feels-like");
const tempRangeEl = document.getElementById("temp-range");
const updatedAtEl = document.getElementById("updated-at");

// 1. Lean async helper: look up city coordinates
async function loadCoordinates(city) {
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Location lookup failed (HTTP ${response.status}).`);
  }

  const data = await response.json();
  if (!data.results || data.results.length === 0) {
    throw new Error(`No city found for "${city}". Check the spelling and try again.`);
  }

  return data.results[0];
}

// 2. Lean async helper: fetch nested weather JSON
async function loadWeather(latitude, longitude) {
  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}` +
    `&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m` +
    `&daily=temperature_2m_max,temperature_2m_min&timezone=auto`;

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Weather API request failed (HTTP ${response.status}).`);
  }

  return response.json();
}

function showStatus(text, isError = false) {
  statusMessage.textContent = text;
  statusMessage.classList.toggle("error", isError);
  statusMessage.hidden = false;
}

function renderWeather(location, weatherData) {
  const { current, current_units: units, daily } = weatherData;
  const label = [location.name, location.country_code].filter(Boolean).join(", ");

  cityNameEl.textContent = label;
  conditionEl.textContent = WMO_CODES[current.weather_code] || "Current conditions";
  temperatureEl.textContent = `${Math.round(current.temperature_2m)}${units.temperature_2m}`;
  humidityEl.textContent = `${current.relative_humidity_2m}${units.relative_humidity_2m}`;
  windSpeedEl.textContent = `${current.wind_speed_10m} ${units.wind_speed_10m}`;
  feelsLikeEl.textContent = `${Math.round(current.apparent_temperature)}${units.apparent_temperature}`;
  tempRangeEl.textContent = `${Math.round(daily.temperature_2m_min[0])}\u00B0 / ${Math.round(daily.temperature_2m_max[0])}\u00B0`;
  updatedAtEl.textContent = `Updated: ${current.time.replace("T", " ")} (${weatherData.timezone_abbreviation})`;

  statusMessage.hidden = true;
  weatherCard.hidden = false;
}

// Centralized async flow with try/catch error handling (matching tutorial pattern)
async function handleCityWeather(city) {
  weatherCard.hidden = true;
  showStatus(`Loading weather for ${city}...`);

  try {
    const location = await loadCoordinates(city);
    const weatherData = await loadWeather(location.latitude, location.longitude);
    renderWeather(location, weatherData);
  } catch (error) {
    console.error("Weather fetch error:", error);
    showStatus(error.message || "Unable to load weather data. Please try again.", true);
  }
}

// Trigger initial load once the DOM is ready
document.addEventListener("DOMContentLoaded", () => {
  handleCityWeather(DEFAULT_CITY);
});

// Handle city search form submission
searchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const query = cityInput.value.trim();
  if (!query) return;

  handleCityWeather(query);
});