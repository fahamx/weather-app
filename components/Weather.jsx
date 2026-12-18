import { useEffect, useState } from "react";
import { CloudSun, Search, ArrowRight } from "lucide-react";
import { forecast } from "./forecast.mjs";
import WeatherInfo from "./WeatherInfo";

export default function Weather() {
  const [request, setRequest] = useState({ city: "Dhaka" });
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [imperial, setImperial] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const timeout = setTimeout(() => {
      controller.abort();
      setLoading(false);
      setError("Search timed out. Please try again.");
    }, 15000);
    setLoading(true);
    setError("");
    forecast(request.city, controller.signal)
      .then(result => {
        if (!controller.signal.aborted) setData(result);
      })
      .catch(err => {
        if (!controller.signal.aborted) setError(err instanceof TypeError ?
          "Couldn’t connect. Check your connection and retry." : err.message);
      })
      .finally(() => {
        clearTimeout(timeout);
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => {
      clearTimeout(timeout);
      controller.abort();
    };
  }, [request]);

  function submit(event) {
    event.preventDefault();
    const city = event.currentTarget.city.value.trim();
    if (city) setRequest({ city });
  }

  return <main>
    <header>
      <strong><CloudSun size={33} color="#245fba"/>Next Weather</strong>
      <form onSubmit={submit}>
        <Search size={19}/>
        <input aria-label="City" name="city" type="search" required pattern=".*\S.*" placeholder="Search for a city" />
        <button aria-label="Search"><ArrowRight size={19}/></button>
      </form>
      <div className="units">
        {["°C","°F"].map((unit,i) => <button key={unit} aria-pressed={imperial === Boolean(i)}
          onClick={() => setImperial(Boolean(i))}>{unit}</button>)}
      </div>
    </header>
    <div role="status">
      {loading && <p>Getting weather for {request.city}…</p>}
      {error && <p>{error} <button onClick={() => setRequest({...request})}>Retry</button></p>}
    </div>
    {data && <WeatherInfo data={data} imperial={imperial}/>}
    <footer>Weather data by <a href="https://open-meteo.com/">Open-Meteo</a></footer>
  </main>;
}
