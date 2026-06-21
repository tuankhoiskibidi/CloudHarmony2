
// ==================== ÁNH XẠ THỜI TIẾT ====================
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

// ==================== API THỜI TIẾT HIỆN TẠI ====================
async function fetchWeatherByCoords(lat, lon) {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&timezone=auto`;
    const resp = await fetch(url);
    if (!resp.ok) throw new Error('Lỗi máy chủ thời tiết');
    const data = await resp.json();
    return data.current;
}

// ==================== GEOCODING ====================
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

// ==================== HIỂN THỊ THỜI TIẾT HIỆN TẠI ====================
function displayWeather(current) {
    const temp = Math.round(current.temperature_2m);
    const humidity = current.relative_humidity_2m;
    const windSpeed = Math.round(current.wind_speed_10m);
    const code = current.weather_code;

    const iconEl = document.getElementById('weatherIcon');
    if (iconEl) iconEl.className = `bi ${getWeatherIcon(code)} display-3`;

    const tempEl = document.getElementById('temperature');
    if (tempEl) tempEl.textContent = `${temp}°C`;

    const descEl = document.getElementById('weatherDescription');
    if (descEl) descEl.textContent = getWeatherDesc(code);

    const detailsEl = document.getElementById('weatherDetails');
    if (detailsEl) detailsEl.textContent = `Độ ẩm ${humidity}% · Gió ${windSpeed} km/h`;
}

// ==================== LOAD THÀNH PHỐ ====================
async function loadWeatherForCity(cityName, displayName = null) {
    try {
        const geo = await getCoordinates(cityName);

        const cityEl = document.getElementById('cityName , country ');
        if (cityEl) cityEl.textContent = `${geo.name}, ${geo.country}`;

        const current = await fetchWeatherByCoords(geo.lat, geo.lon);
        displayWeather(current);

        // Gọi thời tiết 7 ngày
        await loadWeeklyWeather(geo.lat, geo.lon);

    } catch (err) {
        console.error('Lỗi loadWeatherForCity:', err);

        const tempEl = document.getElementById('temperature');
        if (tempEl) tempEl.textContent = '--°C';

        const descEl = document.getElementById('weatherDescription');
        if (descEl) descEl.textContent = 'Không thể tải dữ liệu';

        const detailsEl = document.getElementById('weatherDetails');
        if (detailsEl) detailsEl.textContent = err.message;

        const iconEl = document.getElementById('weatherIcon');
        if (iconEl) iconEl.className = 'bi bi-exclamation-triangle display-3 text-danger';
    }
}

// ==================== THỜI TIẾT 7 NGÀY ====================
function getDayOfWeek(dateStr) {
    const days = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
    const date = new Date(dateStr);
    return days[date.getDay()];
}

async function loadWeeklyWeather(lat, lon) {
    console.log('🔄 Đang tải thời tiết 7 ngày cho:', lat, lon);

    const container = document.getElementById('weeklyContainer');

    if (!container) {
        console.error('❌ KHÔNG TÌM THẤY weeklyContainer trong HTML!');
        return;
    }

    try {
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=temperature_2m_max,temperature_2m_min,weather_code&timezone=auto&forecast_days=7`;
        const resp = await fetch(url);
        if (!resp.ok) throw new Error('Lỗi máy chủ thời tiết');
        const data = await resp.json();
        const daily = data.daily;

        // Xoá nội dung cũ
        container.innerHTML = '';

        for (let i = 0; i < 7; i++) {
            const dateStr = daily.time[i];
            const dayName = getDayOfWeek(dateStr);
            const maxTemp = Math.round(daily.temperature_2m_max[i]);
            const minTemp = Math.round(daily.temperature_2m_min[i]);
            const weatherCode = daily.weather_code[i];
            const icon = getWeatherIcon(weatherCode);

            const cardHTML = `
                <div class="col p-3 border rounded-3 bg-light m-1">
                    ${dayName}<br>
                    <i class="bi ${icon} fs-4"></i><br>
                    ${maxTemp}° ${minTemp}°
                </div>
            `;

            container.innerHTML += cardHTML;

            // Sau ngày thứ 4 (i=3), thêm thẻ ngắt dòng
            if (i === 3) {
                container.innerHTML += '<div class="w-100 my-2"></div>';
            }
        }

        console.log('✅ Đã hiển thị 7 ngày xong!');

    } catch (err) {
        console.error('❌ Lỗi loadWeeklyWeather:', err);
        container.innerHTML = '<p class="text-danger">Không thể tải dữ liệu 7 ngày.</p>';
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
    console.log('🏙️ Load thành phố:', city);
    loadWeatherForCity(city);
});

// Lắng nghe thay đổi từ tab khác
window.addEventListener('storage', (event) => {
    if (event.key === 'weatherCity' && event.newValue) {
        console.log('🔄 Phát hiện đổi thành phố:', event.newValue);
        loadWeatherForCity(event.newValue);
    }
});