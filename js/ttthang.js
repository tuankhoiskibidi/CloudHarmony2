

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

function getWeatherDescShort(code) {
    if (code === 0) return 'Trời nắng';
    if (code >= 1 && code <= 3) return 'Có mây, nắng';
    if (code === 45 || code === 48) return 'Sương mù';
    if (code >= 51 && code <= 55) return 'Mưa phùn';
    if (code >= 61 && code <= 65) return 'Mưa';
    if (code >= 71 && code <= 77) return 'Tuyết rơi';
    if (code >= 80 && code <= 82) return 'Mưa rào';
    if (code >= 85 && code <= 86) return 'Tuyết dày';
    if (code >= 95 && code <= 99) return 'Dông bão';
    return 'Nhiều mây';
}

function getDayOfWeek(dateStr) {
    const days = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
    const date = new Date(dateStr);
    return days[date.getDay()];
}

// ==================== API ====================


async function fetchMonthWeather(lat, lon, year, month) {
    // Tính số ngày trong tháng
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    // Format ngày bắt đầu và kết thúc
    const startDate = `${year}-${String(month + 1).padStart(2, '0')}-01`;
    const endDate = `${year}-${String(month + 1).padStart(2, '0')}-${String(daysInMonth).padStart(2, '0')}`;

    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=temperature_2m_max,temperature_2m_min,weather_code,relative_humidity_2m_mean,wind_speed_10m_max,wind_direction_10m_dominant&timezone=auto&start_date=${startDate}&end_date=${endDate}`;

    const resp = await fetch(url);
    if (!resp.ok) throw new Error('Lỗi máy chủ thời tiết');
    const data = await resp.json();
    return data.daily;
}

// ==================== HIỂN THỊ ====================
function displayMonthWeather(daily, cityName, year, month) {
    const tbody = document.getElementById('monthlyBody');
    if (!tbody) {
        console.error('❌ KHÔNG TÌM THẤY monthlyBody');
        return;
    }

    // Cập nhật tiêu đề
    const titleEl = document.getElementById('monthTitle');
    if (titleEl) {
        titleEl.textContent = `Thời tiết tháng ${month + 1}/${year}`;
    }

    
    tbody.innerHTML = '';


    // Ngày hôm nay để highlight
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Duyệt TẤT CẢ các ngày trong tháng
    for (let i = 0; i < daily.time.length; i++) {
        const dateStr = daily.time[i];
        const date = new Date(dateStr);
        date.setHours(0, 0, 0, 0);

        const dayNumber = date.getDate();
        const dayName = getDayOfWeek(dateStr);
        const maxTemp = Math.round(daily.temperature_2m_max[i]);
        const minTemp = Math.round(daily.temperature_2m_min[i]);
        const weatherCode = daily.weather_code[i];
        const icon = getWeatherIcon(weatherCode);
        const desc = getWeatherDescShort(weatherCode);
        const humidity = Math.round(daily.relative_humidity_2m_mean[i] || 0);
        const windSpeed = Math.round(daily.wind_speed_10m_max[i] || 0);

        // Highlight ngày hôm nay
        const isToday = (date.getTime() === today.getTime());

        // Tạo hàng trong bảng
        const tr = document.createElement('tr');
        if (isToday) {
            tr.className = 'table-primary'; // Highlight xanh nhạt cho hôm nay
        }

        tr.innerHTML = `
            <td>
                <strong>${dayName}</strong><br>
                <small class="text-muted">${dayNumber}/${month + 1}</small>
            </td>
            <td>
                <i class="bi ${icon} fs-4 ${isToday ? 'text-primary' : ''}"></i><br>
                <small>${desc}</small>
            </td>
            <td class="fw-bold text-danger">${maxTemp}°</td>
            <td class="fw-bold text-primary">${minTemp}°</td>
            <td>${humidity}%</td>
            <td>${windSpeed} km/h</td>
        `;

        tbody.appendChild(tr);
    }

    console.log(`✅ Đã hiển thị ${daily.time.length} ngày trong tháng!`);
}



function addNewCityToDropdown() {
    const cityName = localStorage.getItem('weatherCity');
    if (!cityName) return;

    const select = document.getElementById('citySelect');
    if (!select) return;

    const key = cityName.toLowerCase().replace(/\s+/g, '');


    
    const option = document.createElement('option');
    option.id = 'customOption';
    option.value = key;
    option.textContent = `${cityName}`;

    // Thêm thẳng vào select (cuối cùng)
    select.appendChild(option);

    console.log('✅ Đã thêm option:', cityName);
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

async function updateCity() {
    const select = document.getElementById('citySelect');
    const cityKey = select.value;

    const tbody = document.getElementById('monthlyBody');
    if (tbody) tbody.innerHTML = '<tr><td colspan="6" class="text-muted">Đang tải...</td></tr>';

    try {
        const city = await getCoordinates(cityKey);
        if (!city) throw new Error('Không tìm thấy thành phố');

        const now = new Date();
        const year = now.getFullYear();
        const month = now.getMonth();

        const daily = await fetchMonthWeather(city.lat, city.lon, year, month);
        displayMonthWeather(daily, `${city.name}, ${city.country}`, year, month);
    } catch (err) {
        console.error('❌ Lỗi:', err);
        
    }
}
// ==================== KHỞI ĐỘNG ====================
const DEFAULT_CITY = 'Hanoi';

function getSavedCity() {
    return localStorage.getItem('weatherCity') || DEFAULT_CITY;
}



window.addEventListener('load', async () => {
    const city = getSavedCity();
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth(); 

    try {
       
        const geo = await getCoordinates( city);
        const daily = await fetchMonthWeather(geo.lat, geo.lon, year, month);
        displayMonthWeather(daily, `${geo.name}, ${geo.country}`, year, month);
    } catch (err) {
        console.error('❌ Lỗi tải thời tiết tháng:', err);
        const tbody = document.getElementById('monthlyBody');
        if (tbody) {
            tbody.innerHTML = `<tr><td colspan="6" class="text-center text-danger">Không thể tải dữ liệu: ${err.message}</td></tr>`;
        }
    }
});




window.addEventListener('load', function() {
    addNewCityToDropdown();

    const select = document.getElementById('citySelect');
    if (select) {
        select.addEventListener('change', updateCity);
        updateCity();
    }
});

window.addEventListener('storage', function(event) {
    if (event.key === 'newCityName') {
        addNewCityToDropdown();
    }
});