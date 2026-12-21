const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");

const cityName = document.getElementById("cityName");
const temperature = document.getElementById("temperature");
const windSpeed = document.getElementById("windSpeed");
const humidity = document.getElementById("humidity");
const feelsLike = document.getElementById("feelsLike");

const weatherIcon = document.getElementById("weatherIcon");
const weatherDescription = document.getElementById("weatherDescription");
const message = document.getElementById("message");
const recentSearches = document.getElementById("recentSearches");

 
let recentCities = [];


function getWeatherInfo(code) {

    if (code === 0) {
        return { description: "Clear sky", icon: "☀️" };
    } else if (code === 1 || code === 2) {
        return { description: "Mainly clear", icon: "🌤️" };
    } else if (code === 3) {
        return { description: "Overcast", icon: "☁️" };
    } else if (code === 45 || code === 48) {
        return { description: "Foggy", icon: "🌫️" };
    } else if (code >= 51 && code <= 67) {
        return { description: "Rainy", icon: "🌧️" };
    } else if (code >= 71 && code <= 77) {
        return { description: "Snowy", icon: "❄️" };
    } else if (code >= 80 && code <= 82) {
        return { description: "Rain showers", icon: "🌦️" };
    } else if (code >= 85 && code <= 86) {
        return { description: "Snow showers", icon: "🌨️" };
    } else if (code >= 95) {
        return { description: "Thunderstorm", icon: "⛈️" };
    } else {
        return { description: "Weather conditions unavailable", icon: "🌡️" };
    }
}
 
async function getWeather() {

    const city = cityInput.value.trim();

    if (city === "") {
        message.textContent = "Please enter a city name.";
        return;
    }

    message.textContent = "Loading weather...";

    searchBtn.disabled = true;

    try {

         
        const geoURL =
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

        const geoResponse = await fetch(geoURL);

        if (!geoResponse.ok) {
            throw new Error("City search failed.");
        }

        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            message.textContent = "City not found. Try another city.";
            return;
        }

        const location = geoData.results[0];

        
        const weatherURL = 
            `https://api.open-meteo.com/v1/forecast?latitude=${location.latitude}&longitude=${location.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,wind_speed_10m,weather_code`;

        const weatherResponse = await fetch(weatherURL);

        if (!weatherResponse.ok) {
            throw new Error("Weather request failed.");
        }

        const weatherData = await weatherResponse.json();

        const current = weatherData.current;

        console.log("Weather data:", current);
        const weather = getWeatherInfo(current.weather_code);

         
        cityName.textContent = `${location.name}, ${location.country}`;
        temperature.textContent = `${current.temperature_2m}°C`;
        windSpeed.textContent = `${current.wind_speed_10m} km/h`;
        humidity.textContent = `${current.relative_humidity_2m}%`;
        feelsLike.textContent = `${current.apparent_temperature}°C`;

        weatherIcon.textContent = weather.icon;
        weatherDescription.textContent = weather.description;

        message.textContent = "";

    
        recentCities = recentCities.filter(
            cityName => cityName !== location.name
        );

        recentCities.unshift(location.name);

        recentCities = recentCities.slice(0, 5);

        recentSearches.innerHTML = "";

        recentCities.forEach(city => {

            const cityButton = document.createElement("button");

            cityButton.textContent = city;

            cityButton.style.margin = "5px";
            cityButton.style.padding = "8px 12px";
            cityButton.style.borderRadius = "8px";
            cityButton.style.border = "1px solid #334155";
            cityButton.style.background = "#1e293b";
            cityButton.style.color = "white";
            cityButton.style.cursor = "pointer";

            cityButton.addEventListener("click", () => {
                cityInput.value = city;
                getWeather();
            });

            recentSearches.appendChild(cityButton);
        });

    } catch (error) {

        message.textContent = "Unable to load weather. Please try again.";
        console.error(error);

    } finally {

        searchBtn.disabled = false;

    }
}
 
searchBtn.addEventListener("click", getWeather);

 
cityInput.addEventListener("keydown", function(event) {

    if (event.key === "Enter") {
        getWeather();
    }

});
