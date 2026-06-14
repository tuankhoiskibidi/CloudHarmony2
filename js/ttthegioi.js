
const cityInput = document.getElementById('cityInput');
const applyBtn = document.getElementById('applyBtn');
const weatherResult = document.getElementById('weatherResult');

// --- Hàm chuyển đổi mã thời tiết sang icon Bootstrap ---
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

// --- Hàm chuyển đổi mã thời tiết sang mô tả tiếng Việt ---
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

// --- Hàm lấy tọa độ từ tên thành phố ---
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
} // 👈 ĐÃ ĐÓNG HÀM ĐÚNG

// --- Hàm lấy dữ liệu thời tiết từ tọa độ ---
async function fetchWeatherByCoords(lat, lon) {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`;
    const resp = await fetch(url);
    if (!resp.ok) throw new Error('Không lấy được dữ liệu thời tiết');
    const data = await resp.json();
    return {
        temperature_2m: data.current_weather.temperature,
        weather_code: data.current_weather.weathercode
    };
}

// --- Hàm chính: tải và hiển thị thời tiết ---
async function loadWeatherForCity(cityName) {
    try {
        const geo = await getCoordinates(cityName);
        const current = await fetchWeatherByCoords(geo.lat, geo.lon);
        const temperature = current.temperature_2m;
        const iconCode = getWeatherIcon(current.weather_code);
        const description = getWeatherDesc(current.weather_code);

        // 👉 Cập nhật giao diện NGAY TRONG HÀM NÀY sau khi có dữ liệu
        weatherResult.classList.remove('d-none');
        weatherResult.innerHTML = `
            <i class="bi bi-geo-alt-fill fs-3 text-secondary"></i>
            <h5 class="mt-2">${geo.name}, ${geo.country}</h5>
            <i class="bi ${iconCode} display-1 text-secondary my-3"></i>
            <div class="display-5 fw-bold">${temperature}°C</div>
            <p>${description}</p>
        `;
    } catch (err) {
        alert('⚠️ ' + err.message);
        weatherResult.classList.add('d-none');
    }
} // 👈 ĐÃ ĐÓNG HÀM ĐÚNG

// --- Khôi phục tên thành phố đã lưu ---
const savedCity = localStorage.getItem('weatherCity');
if (savedCity) {
    cityInput.value = savedCity;
}

// --- Sự kiện nút "Áp dụng" ---
applyBtn.addEventListener('click', function () {
    const newCity = cityInput.value.trim();
    if (!newCity) {
        alert('⚠️ Vui lòng nhập tên thành phố.');
        return;
    }
    localStorage.setItem('weatherCity', newCity);
    loadWeatherForCity(newCity); // Gọi hàm chính để xử lý mọi thứ
});

// --- Sự kiện nhấn Enter trong ô input ---
cityInput.addEventListener('keypress', function (e) {
    if (e.key === 'Enter') {
        applyBtn.click();
    }
});