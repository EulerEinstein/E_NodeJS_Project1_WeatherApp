const weatherCodeImages = require("../data/weatherCodeImages.json");
const { getLatLng } = require("../services/geocode.service");
const { getWeatherData } = require("../services/weather.service");

const getWeatherCondition = (weatherCode, isDay) => {
  const conditions = weatherCodeImages[String(weatherCode)];
  const period = Number(isDay) === 0 ? "night" : "day";

  if (!conditions || !conditions[period]) {
    return { description: "Unknown", image: "" };
  }

  return conditions[period];
};

const renderForecastPage = (res, locals, statusCode = 200) =>
  new Promise((resolve, reject) => {
    res.status(statusCode).render("forecast", locals, (err, html) => {
      if (err) {
        reject(err);
        return;
      }

      res.status(statusCode).send(html);
      resolve();
    });
  });

const renderForecastError = (res, error, statusCode = 404) =>
  renderForecastPage(res, { error }, statusCode);

const getWeatherForecast = async (req, res) => {
  const locationQuery = typeof req.query.q === "string" ? req.query.q.trim() : "";

  if (!locationQuery) {
    return renderForecastError(res, "Please enter a location name.", 400);
  }

  try {
    const location = await getLatLng(locationQuery);

    const latitude = location?.geometry?.lat;
    const longitude = location?.geometry?.lng;

    if (typeof latitude !== "number" || typeof longitude !== "number") {
      await renderForecastError(
        res,
        `No location found for "${locationQuery}". Try a different name.`
      );
      return;
    }

    const weatherData = await getWeatherData(location);

    if (!weatherData?.current || !weatherData?.hourly?.time) {
      await renderForecastError(
        res,
        "Weather data is unavailable for this location."
      );
      return;
    }

    const currentCondition = getWeatherCondition(
      weatherData.current.weather_code,
      weatherData.current.is_day
    );

    const current = {
      time: weatherData.current.time,
      temperature: weatherData.current.temperature_2m,
      windSpeed: weatherData.current.wind_speed_10m,
      windDirection: weatherData.current.wind_direction_10m,
      weatherCode: weatherData.current.weather_code,
      isDay: Number(weatherData.current.is_day) === 1,
      description: currentCondition.description,
      image: currentCondition.image,
    };

    const hourly = weatherData.hourly.time.map((time, index) => {
      const isDay = Number(weatherData.hourly.is_day?.[index]) === 1;
      const condition = getWeatherCondition(
        weatherData.hourly.weather_code?.[index],
        isDay ? 1 : 0
      );

      return {
        time: time == null ? "" : String(time),
        temperature: weatherData.hourly.temperature_2m?.[index],
        weatherCode: weatherData.hourly.weather_code?.[index],
        isDay,
        description: condition.description,
        image: condition.image,
      };
    });

    const currentTime =
      typeof weatherData.current.time === "string"
        ? weatherData.current.time
        : "";

    current.time = currentTime;

    await renderForecastPage(res, {
      location,
      current,
      hourly,
      error: null,
    });
  } catch (error) {
    console.error("Forecast request failed:", error);

    if (res.headersSent) {
      return;
    }

    try {
      await renderForecastError(
        res,
        "Unable to fetch the forecast right now. Please try again.",
        200
      );
    } catch (renderError) {
      console.error("Forecast error page failed:", renderError);
      res
        .status(200)
        .type("html")
        .send("Unable to fetch the forecast right now. Please try again.");
    }
  }
};

module.exports = { getWeatherForecast };
