// https://gist.github.com/stellasphere/9490c195ed2b53c707087c8c2db4ec0c
const wmo_codes = await (await fetch("js/wmo-codes.json")).json();

const get_weather = async (lat, lon) => {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=precipitation_probability_max&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m,is_day&wind_speed_unit=mph&temperature_unit=fahrenheit&precipitation_unit=inch`;
    const response = await fetch(url);

    if (!response.ok) throw new Error(`Response status: ${response.status}`);

    return await response.json();
};

const update_weather = async (lat, lon) => {
    try {
        Swal.fire({
            title: "Fetching weather...",
            allowOutsideClick: false,
            didOpen: () => Swal.showLoading()
        });

        const res = await get_weather(lat, lon);
        Swal.close();

        const current = res.current;
        const units = res.current_units;

        document.getElementById("temperature").textContent = current.temperature_2m + " " + units.temperature_2m;
        document.getElementById("humidity").textContent = current.relative_humidity_2m + units.relative_humidity_2m + " humidity";
        document.getElementById("wind_speed").textContent = current.wind_speed_10m + " " + units.wind_speed_10m;
        document.getElementById("precipitation").textContent = res.daily.precipitation_probability_max[0] + "% chance of precipitation";

        const period = current.is_day ? "day" : "night";
        const code_data = wmo_codes[current.weather_code];
        const icon_url = code_data?.[period]?.image || "http://openweathermap.org/img/wn/01d@2x.png"; // did u know about this tech its p100 js technology bestowed upon me from god
        document.getElementById("weather_icon").src = icon_url.replace("@2x", "@4x");
        document.getElementById("condition").textContent = code_data?.[period]?.description || "Unknown";
    } catch (err) {
        Swal.fire({
            icon: "error",
            title: "Weather Error",
            text: "Couldn't load weather data."
        });
    }
};

const location_success = async (pos) => {
    const { latitude, longitude } = pos.coords;
    document.getElementById("loc").textContent = latitude.toFixed(2) + ", " + longitude.toFixed(2);
    await update_weather(latitude, longitude);
};

const location_error = (err) => {
    Swal.fire({
        icon: "error",
        title: "Location Error",
        text: "Couldn't get your location. Allow location access and reload the page."
    });
};

const get_location = () => {
    if (!navigator.geolocation) {
        Swal.fire({
            icon: "error",
            title: "Not Supported",
            text: "Your browser doesn't support geolocation."
        });
        return;
    }

    Swal.fire({
        title: "Getting location...",
        allowOutsideClick: false,
        didOpen: () => Swal.showLoading()
    });

    navigator.geolocation.getCurrentPosition(location_success, location_error);
};

get_location();
