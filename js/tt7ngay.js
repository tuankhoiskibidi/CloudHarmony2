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


function getDayOfWeek(dateStr) {
    const days = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
    const date = new Date(dateStr);
    return days[date.getDay()];
}

async function loadWeeklyWeather(cityName = 'Hanoi') {
    

    const container = document.getElementById('7day-forecast-list');

    if (!container) {
        console.error('❌ KHÔNG TÌM THẤY 7day-forecast-list trong HTML!');
        return;
    }

    try {
        

        const geo = await getCoordinates(cityName);
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${geo.lat}&longitude=${geo.lon}&daily=temperature_2m_max,temperature_2m_min,weather_code&timezone=auto&forecast_days=7`;
        const resp = await fetch(url);
        console.log('🔄 Đang tải thời tiết 7 ngày cho:', geo.lat, geo.lon);
        if (!resp.ok) throw new Error('Lỗi máy chủ thời tiết');
        const data = await resp.json();
        const daily = data.daily;
        const citydisplay = document.getElementById('cityName');
        if (citydisplay) citydisplay.textContent = `Dự báo 7 ngày · ${geo.name}`;

        // Xoá nội dung cũ
        container.innerHTML = '';

        for (let i = 0; i < 7; i++) {
            const dateStr = daily.time[i];
            const dayName = getDayOfWeek(dateStr);
            const maxTemp = Math.round(daily.temperature_2m_max[i]);
            const minTemp = Math.round(daily.temperature_2m_min[i]);
            const weatherCode = daily.weather_code[i];
            const icon = getWeatherIcon(weatherCode);
            const desc = getWeatherDesc(weatherCode);

            const cardHTML = `
                <div class="card card-soft p-3 bg-white">
                    <div class="row align-items-center">
                        <div class="col-2 text-center fw-bold">${dayName}</div>
                        <div class="col-2 text-center"><i class="bi ${icon} fs-2"></i></div>
                        <div class="col">${desc}</div>
                        <div class="col text-end fw-bold">${maxTemp}° / ${minTemp}°</div>
                    </div>
                </div>
            `;

            container.innerHTML += cardHTML;

           
            
        }

        console.log('✅ Đã hiển thị 7 ngày xong!');

    } catch (err) {
        console.error('❌ Lỗi loadWeeklyWeather:', err);
        container.innerHTML = '<p class="text-danger">Không thể tải dữ liệu 7 ngày.</p>';
    }
}

const DEFAULT_CITY = 'Hanoi';
const DEFAULT_DISPLAY = 'Hà Nội, Việt Nam';

function getSavedCity() {
    return localStorage.getItem('weatherCity') || DEFAULT_CITY;
}

window.addEventListener('load', () => {
    const city = getSavedCity();
    console.log('🏙️ Load thành phố:', city);
    loadWeeklyWeather(city);
});

// Lắng nghe thay đổi từ tab khác
window.addEventListener('storage', (event) => {
    if (event.key === 'weatherCity' && event.newValue) {
        console.log('🔄 Phát hiện đổi thành phố:', event.newValue);
        loadWeeklyWeather(event.newValue);
    }
});