export function condition(code, night = false) {
  if (code === 0) return night ? "Clear night" : "Sunny";
  if (code === 1) return night ? "Mostly clear" : "Mostly sunny";
  if (code === 2) return "Partly cloudy";
  if (code === 3) return "Overcast";
  if (code <= 48) return "Fog";
  if (code <= 57) return "Drizzle";
  if (code <= 67) return "Rain";
  if (code <= 77 || code === 85 || code === 86) return "Snow";
  if (code <= 82) return "Showers";
  return "Thunderstorms";
}

export function temperature(c, imperial) {
  return Math.round(imperial ? c * 1.8 + 32 : c) + "°";
}

export async function forecast(query, signal) {
  async function get(url, params) {
    const response = await fetch(url + "?" + new URLSearchParams(params), { signal });
    if (!response.ok) throw new Error("Weather service unavailable. Try again shortly.");
    return response.json();
  }
  const { results } = await get("https://geocoding-api.open-meteo.com/v1/search", {
    name: query.trim(), count: 1, language: "en"
  });
  if (!results?.length) throw new Error("City not found. Check the spelling or try another city.");
  const { latitude, longitude, name, country } = results[0];
  const data = await get("https://api.open-meteo.com/v1/forecast", {
    latitude, longitude, timezone: "auto", forecast_days: 7, wind_speed_unit: "kmh",
    current: "temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m",
    daily: "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max"
  });
  if (!data.current || data.daily?.time?.length !== 7) throw new Error("Incomplete forecast. Try again later.");
  return { name, country, ...data };
}
