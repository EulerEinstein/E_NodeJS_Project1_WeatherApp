# Weather App

A small web app for looking up the current weather and today's hourly forecast for a city or place name.

Type a location, and the app shows the matched place, the current temperature, wind, and weather condition, then an hour-by-hour forecast with an icon and a short description for each hour. Night hours use the night icon.

## How it works

1. The home page sends the place name to `/forecast`.
2. [OpenCage](https://opencagedata.com/) turns that name into latitude and longitude.
3. [Open-Meteo](https://open-meteo.com/) returns the current conditions and the hourly forecast for the local timezone.
4. Weather codes are matched to descriptions and icons in `data/weatherCodeImages.json`, and the result is rendered with EJS.

If the place cannot be found, or a request fails, the forecast page shows an error instead of crashing.

## Requirements

- Node.js
- An OpenCage API key

Open-Meteo does not need a key.

## Setup

```bash
npm install
```

Create a `.env` file in the project root:

```
OPENCAGE_API_KEY=your_key_here
PORT=3000
```

`PORT` is optional. The server uses `3000` when it is not set.

Start the app:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Project layout

| Path | Role |
| --- | --- |
| `server.js` | Express app, EJS, and static files |
| `routers/` | Home and forecast routes |
| `controllers/` | Request handling and page rendering |
| `services/` | OpenCage and Open-Meteo requests |
| `views/` | EJS pages |
| `public/` | CSS |
| `data/weatherCodeImages.json` | Condition names and icons |

## Routes

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/` | Search page |
| GET | `/forecast?q=London` | Forecast for the given place |
