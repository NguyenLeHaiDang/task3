/* 
 * Click nbfs://nbhost/SystemFileSystem/Templates/Licenses/license-default.txt to change this license
 * Click nbfs://nbhost/SystemFileSystem/Templates/Other/javascript.js to edit this template
 */
const LAT = 21.0285;
const LON = 105.8542;
let weatherData = null;
let selectedDayIndex = 0;

document.addEventListener('DOMContentLoaded', () => {
    fetchWeather();
});

async function fetchWeather() {
    try {
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${LAT}&longitude=${LON}&current=temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m,uv_index,is_day&hourly=temperature_2m,wind_speed_10m,precipitation_probability,uv_index&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset&wind_speed_unit=mph&temperature_unit=fahrenheit&timezone=Asia%2FBangkok&forecast_days=7`;

        const response = await fetch(url);
        weatherData = await response.json();

        if (weatherData && weatherData.current) {
            renderCurrentWeather(weatherData);
            renderHourlyData('temp');
            renderDailyForecast(weatherData.daily);
            setupTabListeners();

            document.getElementById('loader').classList.add('hidden');
            document.getElementById('main-content').classList.remove('hidden');
        }
    } catch (error) {
        console.error("Error in API call:", error);
    }
}

window.selectDay = function (index) {
    selectedDayIndex = index;
    renderDailyForecast(weatherData.daily);

    const activeTabEl = document.querySelector('.tab-btn.active-tab');
    const activeType = activeTabEl ? activeTabEl.getAttribute('data-type') : 'temp';

    if (activeType !== 'sun') {
        renderHourlyData(activeType);
    }
};

function renderHourlyData(type) {
    const container = document.getElementById('hourly-container');
    const weeklySection = document.getElementById('daily-container'); 

    if (!weatherData || !weatherData.hourly) return;

    let html = '';

    if (type === 'sun') {
        if (weeklySection) weeklySection.classList.add('hidden');
        renderSunDataView();
        return;
    } else {
        if (weeklySection) weeklySection.classList.remove('hidden');
    }

    const startIdx = selectedDayIndex * 24;
    const endIdx = startIdx + 24;

    for (let i = startIdx; i < endIdx; i += 3) {
        if (!weatherData.hourly.time[i]) break;

        const timeDate = new Date(weatherData.hourly.time[i]);
        const timeStr = timeDate.getHours() + ":00";
        let val = "", icon = "";

        switch (type) {
            case 'temp':
                val = Math.round(weatherData.hourly.temperature_2m[i]) + "°";
                icon = "fa-thermometer-half";
                break;
            case 'precip':
                val = (weatherData.hourly.precipitation_probability[i] || 0) + "%";
                icon = "fa-tint";
                break;
            case 'wind':
                val = Math.round(weatherData.hourly.wind_speed_10m[i]) + " mph";
                icon = "fa-wind";
                break;
            case 'uv':
                val = "Index " + Math.round(weatherData.hourly.uv_index[i]);
                icon = "fa-sun";
                break;
        }

        html += `
            <div class="min-w-[80px] text-center animate-fade">
                <p class="text-gray-400 text-xs">${timeStr}</p>
                <p class="font-bold my-2 text-gray-700">${val}</p>
                <i class="fas ${icon} text-blue-300"></i>
            </div>`;
    }
    container.innerHTML = html;
}

function renderDailyForecast(daily) {
    const container = document.getElementById('daily-container');
    if (!daily) return;

    let html = '';
    for (let i = 0; i < 7; i++) {
        const date = new Date(daily.time[i]);
        const dayName = i === 0 ? "Today" : date.toLocaleDateString('en-US', { weekday: 'short' });
        const isSelected = i === selectedDayIndex;
        const activeClass = isSelected ? 'bg-blue-50 border-blue-400 shadow-sm' : 'border-transparent hover:bg-gray-50';
        const iconClass = getWeatherIcon(daily.weather_code[i]);

        html += `
            <div onclick="selectDay(${i})" class="flex flex-col items-center p-3 cursor-pointer border-2 transition-all rounded-xl ${activeClass}">
                <p class="text-xs font-bold ${isSelected ? 'text-blue-600' : 'text-gray-500'}">${dayName}</p>
                <i class="fas ${iconClass} my-3 ${isSelected ? 'text-blue-500' : 'text-gray-400'}"></i>
                <p class="text-xs font-bold text-gray-800">${Math.round(daily.temperature_2m_max[i])}°</p>
            </div>`;
    }
    container.innerHTML = html;
}

function getWeatherIcon(code) {
    if (code === 0) return "fa-sun text-yellow-500";
    if (code <= 3) return "fa-cloud-sun";
    if (code >= 51 && code <= 67) return "fa-cloud-showers-heavy text-blue-400";
    if (code >= 71 && code <= 77) return "fa-snowflake";
    if (code >= 95) return "fa-bolt text-purple-500";
    return "fa-cloud";
}

function setupTabListeners() {
    const tabs = document.querySelectorAll('.tab-btn');
    tabs.forEach(tab => {
        tab.onclick = () => {
            tabs.forEach(t => {
                t.classList.remove('active-tab');
                t.classList.add('text-gray-500', 'border-gray-200');
            });
            tab.classList.add('active-tab');
            tab.classList.remove('text-gray-500', 'border-gray-200');

            const type = tab.getAttribute('data-type');
            renderHourlyData(type);
        };
    });
}

function renderCurrentWeather(data) {
    const current = data.current;
    const tempEl = document.getElementById('current-temp');
    if (tempEl) {
        tempEl.innerHTML = `${Math.round(current.temperature_2m)}<span class="text-3xl align-top">°F</span>`;
    }
    document.getElementById('precip').innerText = `${current.precipitation}%`;
    document.getElementById('humidity').innerText = `${current.relative_humidity_2m}%`;
    document.getElementById('wind-speed').innerText = `${current.wind_speed_10m} mph`;
    const iconUrl = current.is_day ? "https://openweathermap.org/img/wn/02d@2x.png" : "https://openweathermap.org/img/wn/02n@2x.png";
    document.getElementById('weather-icon').src = iconUrl;
}

function renderSunDataView() {
    const container = document.getElementById('hourly-container');
    if (!weatherData || !weatherData.daily) return;

    let html = '';
    for (let i = 0; i < 5; i++) {
        const date = new Date(weatherData.daily.time[i]);
        const dayName = i === 0 ? "Today" : date.toLocaleDateString('en-US', { weekday: 'short' });
        const sunrise = weatherData.daily.sunrise[i]?.split("T")[1] || "--:--";
        const sunset = weatherData.daily.sunset[i]?.split("T")[1] || "--:--";

        html += `
            <div class="min-w-[120px] text-center animate-fade px-2 border-r border-gray-100 last:border-0">
                <p class="text-gray-400 text-xs mb-2">${dayName}</p>
                <div class="flex flex-col gap-2">
                    <div class="flex items-center justify-center gap-2">
                        <i class="fas fa-arrow-up text-yellow-500 text-[10px]"></i>
                        <span class="text-sm font-bold text-gray-700">${sunrise}</span>
                    </div>
                    <div class="flex items-center justify-center gap-2">
                        <i class="fas fa-arrow-down text-orange-500 text-[10px]"></i>
                        <span class="text-sm font-bold text-gray-700">${sunset}</span>
                    </div>
                </div>
            </div>`;
    }
    container.innerHTML = html;
}

