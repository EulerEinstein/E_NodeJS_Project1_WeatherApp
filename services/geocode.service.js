require("dotenv").config();

const getLatLng = async (query) => {
  const apiKey = process.env.OPENCAGE_API_KEY;
  const apiUrl = "https://api.opencagedata.com/geocode/v1/json";

  if (!apiKey) {
    throw new Error("Geocoding API key is not configured");
  }

  const requestUrl =
    apiUrl +
    "?key=" +
    apiKey +
    "&q=" +
    encodeURIComponent(query) +
    "&pretty=1" +
    "&no_annotations=1";

  const response = await fetch(requestUrl);

  const data = await response.json().catch(() => ({}));

  if (response.ok) {
    const match = data.results?.[0];
    const latitude = match?.geometry?.lat;
    const longitude = match?.geometry?.lng;

    if (typeof latitude !== "number" || typeof longitude !== "number") {
      return null;
    }

    return match;
  }

  // OpenCage returns 400 for a query it cannot geocode, including a
  // name that is not a place. That is a user miss, not a server failure.
  if (response.status === 400 || response.status === 404) {
    return null;
  }

  const message = data.status?.message || `Geocoding failed (${response.status})`;
  throw new Error(message);
};

module.exports = { getLatLng };
