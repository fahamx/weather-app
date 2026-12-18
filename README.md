# Next Weather

A responsive Next.js weather dashboard. Search by city, switch between °C and °F, and view seven days of highs, lows and precipitation probabilities. Wind is displayed in km/h or mph.

## Run locally

Use Node.js 22 or 24 and npm.

~~~sh
npm ci
npm run dev
~~~

Open http://localhost:3000. No API key or environment file is required.

## Checks and production

~~~sh
npm test
npm run build
npm start
~~~

The browser sends city searches to [Open-Meteo](https://open-meteo.com/) and requests weather for the first matching location. Dhaka is the default. Times use the selected city's time zone. An internet connection is required. Review the provider's [terms](https://open-meteo.com/en/terms) before commercial deployment.
