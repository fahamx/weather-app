import { Sun, Moon, CloudSun, CloudMoon, Cloud, CloudFog, CloudDrizzle, CloudRain,
  CloudSnow, CloudLightning, Thermometer, Droplets, Wind, Droplet, MapPin } from "lucide-react";
import { condition, temperature } from "./forecast.mjs";

function Icon({ label, night, size = 34 }) {
  const Symbol = {
    Sunny: Sun, "Clear night": Moon, "Mostly clear": CloudMoon, "Mostly sunny": CloudSun,
    "Partly cloudy": night ? CloudMoon : CloudSun, Overcast: Cloud, Fog: CloudFog,
    Drizzle: CloudDrizzle, Rain: CloudRain, Snow: CloudSnow, Showers: CloudRain,
    Thunderstorms: CloudLightning
  }[label];
  return <Symbol size={size} strokeWidth={1.7} aria-hidden="true"/>;
}

export default function WeatherInfo({ data, imperial }) {
  const { current: now, daily, name, country } = data;
  const temp = value => temperature(value, imperial);
  const night = !now.is_day;
  const label = condition(now.weather_code, night);
  const date = (day, options) => new Date(day + "T12:00:00").toLocaleDateString("en-US", options);
  return <>
    <section className="hero">
      <h1><MapPin/>{name}{country && ", " + country}</h1>
      <div>{date(daily.time[0], {weekday:"long", month:"long", day:"numeric"})} · {now.time.slice(11)} local time</div>
      <div className="temp">{temp(now.temperature_2m)}</div>
      <div className="condition"><Icon label={label} night={night}/>{label}</div>
      <div className="stats">
        <div><Thermometer/>Feels like<b>{temp(now.apparent_temperature)}</b></div>
        <div><Droplets/>Humidity<b>{now.relative_humidity_2m}%</b></div>
        <div><Wind/>Wind<b>{Math.round(now.wind_speed_10m * (imperial ? 0.621371 : 1))} {imperial ? "mph" : "km/h"}</b></div>
      </div>
    </section>
    <h2>7-day forecast</h2>
    <section className="week">
      {daily.time.map((day,i) => {
        const sky = condition(daily.weather_code[i]);
        const chance = daily.precipitation_probability_max[i];
        return <article key={day}>
          <b>{i ? date(day,{weekday:"short"}) : "Today"}</b>
          <Icon label={sky}/>
          <small>{sky}</small>
          <div className="range"><b>{temp(daily.temperature_2m_max[i])}</b> {temp(daily.temperature_2m_min[i])}</div>
          <span title="Precipitation probability"><Droplet size={14}/>{chance == null ? "—" : chance + "%"}</span>
        </article>;
      })}
    </section>
  </>;
}
