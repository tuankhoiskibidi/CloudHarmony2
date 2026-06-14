
function getWeatherIcon(code) {
    if (code === 0) return 'bi-sun';
    if (code >= 1 && code <= 3) return 'bi-cloud-sun';
    if (code === 45 || code === 48) return 'bi-cloud-fog';
    if (code >= 51 && code <= 55) return 'bi-cloud-drizzle';
    if (code >= 61 && code <= 65) return 'bi-cloud-rain';
    if (code >= 71 && code <= 77) return 'bi-snow';
    if (code >= 80 && code <= 82) return 'bi-cloud-rain-heavy';
    if (code >= 85 && code <= 86) return 'bi-snow2';
    if (code >= 95 && code <= 99) return 'bi-cloud-lightning';
    return 'bi-cloud';
}

function getWeatherDesc(code) {
    if (code === 0) return 'Trời quang, nắng đẹp';
    if (code === 1) return 'Ít mây, nắng nhẹ';
    if (code === 2) return 'Có mây, nắng nhẹ';
    if (code === 3) return 'Nhiều mây';
    if (code === 45) return 'Sương mù';
    if (code === 48) return 'Sương mù đọng';
    if (code >= 51 && code <= 53) return 'Mưa phùn nhẹ';
    if (code >= 55 && code <= 57) return 'Mưa phùn';
    if (code >= 61 && code <= 63) return 'Mưa nhẹ';
    if (code >= 65 && code <= 67) return 'Mưa vừa';
    if (code >= 71 && code <= 73) return 'Tuyết rơi nhẹ';
    if (code >= 75 && code <= 77) return 'Tuyết rơi';
    if (code >= 80 && code <= 81) return 'Mưa rào nhẹ';
    if (code === 82) return 'Mưa rào';
    if (code >= 85 && code <= 86) return 'Tuyết rơi dày';
    if (code === 95) return 'Dông';
    if (code >= 96 && code <= 99) return 'Dông bão, mưa đá';
    return 'Không xác định';
}



// ==================== API ====================
async function fetchWeatherByCoords(lat, lon) {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&timezone=auto`;
    const resp = await fetch(url);
    if (!resp.ok) throw new Error('Lỗi máy chủ thời tiết');
    const data = await resp.json();
    return data.current;
}

async function getCoordinates(cityName) {
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cityName)}&count=1&language=vi&format=json`;
    const resp = await fetch(url);
    if (!resp.ok) throw new Error('Không kết nối được dịch vụ địa lý');
    const data = await resp.json();
    if (!data.results || data.results.length === 0) throw new Error('Không tìm thấy thành phố');
    const place = data.results[0];
    return {
        lat: place.latitude,
        lon: place.longitude,
        name: place.name,
        country: place.country || ''
    };
}

function displayWeather(current) {
    const temp = Math.round(current.temperature_2m);
    const humidity = current.relative_humidity_2m;
    const windSpeed = Math.round(current.wind_speed_10m);
    const code = current.weather_code;

    document.getElementById('weatherIcon').className = `bi ${getWeatherIcon(code)} display-3 `;
    document.getElementById('temperature').textContent = `${temp}°C`;
    document.getElementById('weatherDescription').textContent = getWeatherDesc(code);
    document.getElementById('weatherDetails').textContent = `Độ ẩm ${humidity}% · Gió ${windSpeed} km/h`;
}


async function loadWeatherForCity(cityName, displayName = null) {

    try {
        const geo = await getCoordinates(cityName);
        document.getElementById('cityName , country ').textContent = `${geo.name}, ${geo.country}`;
        const current = await fetchWeatherByCoords(geo.lat, geo.lon);
        displayWeather(current);
    } catch (err) {
        console.error(err);
        document.getElementById('temperature').textContent = '--°C';
        document.getElementById('weatherDescription').textContent = 'Không thể tải dữ liệu';
        document.getElementById('weatherDetails').textContent = err.message;
        document.getElementById('weatherIcon').className = 'bi bi-exclamation-triangle display-3 text-danger';
    }
}

// ==================== KHỞI ĐỘNG ====================
const DEFAULT_CITY = 'Hanoi';
const DEFAULT_DISPLAY = 'Hà Nội, Việt Nam';

function getSavedCity() {
    return localStorage.getItem('weatherCity') || DEFAULT_CITY;
}

window.addEventListener('load', () => {
    const city = getSavedCity();
    const display = (city === DEFAULT_CITY) ? DEFAULT_DISPLAY : null;
    loadWeatherForCity(city, display);
});

// Lắng nghe thay đổi từ trang settings (tab khác)
window.addEventListener('storage', (event) => {
    if (event.key === 'weatherCity' && event.newValue) {
        loadWeatherForCity(event.newValue);
    }
});