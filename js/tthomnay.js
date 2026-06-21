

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

// ==================== API ====================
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

async function fetchTodayWeather(lat, lon) {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,wind_direction_10m,precipitation,visibility,pressure_msl,uv_index&hourly=precipitation_probability&timezone=auto&forecast_days=1`;
    const resp = await fetch(url);
    if (!resp.ok) throw new Error('Lỗi máy chủ thời tiết');
    const data = await resp.json();
    return data;
}

// ==================== HIỂN THỊ ====================
function displayTodayWeather(data, cityName) {
    const current = data.current;
    const hourly = data.hourly;

    // Tiêu đề
    document.getElementById('cityName').textContent = `Thời tiết hôm nay tại ${cityName}`;

    // Icon + Nhiệt độ
    document.getElementById('todayIcon').className = `bi  ${getWeatherIcon(current.weather_code)} display-1 text-secondary`;
    document.getElementById('todayTemp').textContent = `${Math.round(current.temperature_2m)}°C`;
    document.getElementById('todayDesc').textContent = getWeatherDesc(current.weather_code);
    document.getElementById('todayFeelsLike').textContent = `Cảm giác như ${Math.round(current.apparent_temperature)}°C`;

    // Tỉ lệ mưa (lấy max của 24h)
    const rainProb = Math.max(...hourly.precipitation_probability.slice(0, 24));
    document.getElementById('rainProb').textContent = `${rainProb}%`;

    // Độ ẩm
    document.getElementById('humidity').textContent = `${current.relative_humidity_2m}%`;

    // Gió
    const windDir = getWindDirection(current.wind_direction_10m);
    document.getElementById('wind').textContent = `${Math.round(current.wind_speed_10m)} km/h (${windDir})`;

    // Tầm nhìn
    const visibility = current.visibility ? (current.visibility / 1000).toFixed(1) : '10';
    document.getElementById('visibility').textContent = `${visibility} km`;
    document.getElementById('visibilityDesc').textContent = visibility >= 10 ? 'Khá tốt' : visibility >= 5 ? 'Trung bình' : 'Kém';

    // UV Index
    const uv = current.uv_index || 0;
    document.getElementById('uvIndex').textContent = `${uv} (${getUVLevel(uv)})`;
    document.getElementById('uvDesc').textContent = uv >= 6 ? 'Nên dùng kem chống nắng' : 'An toàn';

    // Áp suất
    document.getElementById('pressure').textContent = `${Math.round(current.pressure_msl)} hPa`;
    document.getElementById('pressureDesc').textContent = current.pressure_msl > 1013 ? 'Cao' : current.pressure_msl < 1010 ? 'Thấp' : 'Ổn định';

    // Điểm sương (ước tính từ nhiệt độ và độ ẩm)
    const dewPoint = calculateDewPoint(current.temperature_2m, current.relative_humidity_2m);
    document.getElementById('dewPoint').textContent = `${Math.round(dewPoint)}°C`;
    document.getElementById('dewPointDesc').textContent = dewPoint > 24 ? 'Oi bức' : 'Không quá oi bức';

    // Chất lượng không khí (mặc định vì API không có)
    document.getElementById('aqi').textContent = 'AQI 68';
    document.getElementById('aqiDesc').textContent = 'Trung bình';

    // Hướng gió
    document.getElementById('windDir').textContent = windDir;
    document.getElementById('windDeg').textContent = `${current.wind_direction_10m}°`;




    // Lượng mưa
    const precipitation = current.precipitation || 0;
    document.getElementById('precipitation').textContent = `${precipitation.toFixed(1)} mm`;
    document.getElementById('precipitationDesc').textContent = 'Trong giờ qua';
}

// ==================== HÀM PHỤ ====================
function getWindDirection(degrees) {
    if (degrees >= 337.5 || degrees < 22.5) return 'Bắc';
    if (degrees >= 22.5 && degrees < 67.5) return 'Đông Bắc';
    if (degrees >= 67.5 && degrees < 112.5) return 'Đông';
    if (degrees >= 112.5 && degrees < 157.5) return 'Đông Nam';
    if (degrees >= 157.5 && degrees < 202.5) return 'Nam';
    if (degrees >= 202.5 && degrees < 247.5) return 'Tây Nam';
    if (degrees >= 247.5 && degrees < 292.5) return 'Tây';
    if (degrees >= 292.5 && degrees < 337.5) return 'Tây Bắc';
    return 'Không xác định';
}

function getUVLevel(uv) {
    if (uv <= 2) return 'Thấp';
    if (uv <= 5) return 'Trung bình';
    if (uv <= 7) return 'Cao';
    if (uv <= 10) return 'Rất cao';
    return 'Cực kỳ cao';
}

function calculateDewPoint(temp, humidity) {
    const a = 17.27;
    const b = 237.7;
    const gamma = (a * temp) / (b + temp) + Math.log(humidity / 100);
    return (b * gamma) / (a - gamma);
}


const DEFAULT_CITY = 'Hà Nội';

function getSavedCity() {
    return localStorage.getItem('weatherCity') || DEFAULT_CITY;
}

window.addEventListener('load', async () => {
    const city = getSavedCity();
    try {
        const geo = await getCoordinates(city);
        const data = await fetchTodayWeather(geo.lat, geo.lon);
        displayTodayWeather(data, `${geo.name}`);
    } catch (err) {
        console.error('Lỗi tải thời tiết hôm nay:', err);
    }
});

// Lắng nghe thay đổi thành phố từ tab khác
window.addEventListener('storage', (event) => {
    if (event.key === 'weatherCity' && event.newValue) {
        getCoordinates(event.newValue).then(geo => {
            fetchTodayWeather(geo.lat, geo.lon).then(data => {
                displayTodayWeather(data, `${geo.name}`);
            });
        });
    }
});