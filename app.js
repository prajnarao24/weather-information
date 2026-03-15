// ── API Config ─────────────────────────────────────────────────────────────
const API_KEY = '024dd57ac215881acec62f7d904e0d73';
const API_URL = 'https://api.openweathermap.org/data/2.5/weather';

// ── DOM Refs ───────────────────────────────────────────────────────────────
const cityInput     = document.getElementById('cityInput');
const getWeatherBtn = document.getElementById('getWeatherBtn');
const loader        = document.getElementById('loader');
const errorBanner   = document.getElementById('errorBanner');
const errorText     = document.getElementById('errorText');
const results       = document.getElementById('results');

// ── Event Listeners ────────────────────────────────────────────────────────
getWeatherBtn.addEventListener('click', getWeather);
cityInput.addEventListener('keypress', e => { if (e.key === 'Enter') getWeather(); });

// ── Live Clock ─────────────────────────────────────────────────────────────
function updateClock() {
  const now   = new Date();
  const hh    = String(now.getHours()).padStart(2,'0');
  const mm    = String(now.getMinutes()).padStart(2,'0');
  const ss    = String(now.getSeconds()).padStart(2,'0');
  const days  = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  const months= ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  document.getElementById('timeDisplay').textContent = `${hh}:${mm}:${ss}`;
  document.getElementById('dateDisplay').textContent =
    `${days[now.getDay()]}, ${now.getDate()} ${months[now.getMonth()]} ${now.getFullYear()}`;
}
updateClock();
setInterval(updateClock, 1000);

// ── Theme Toggle ───────────────────────────────────────────────────────────
function toggleTheme() {
  const isLight = document.body.classList.toggle('light-mode');
  document.getElementById('themeIcon').textContent  = isLight ? '🌙' : '☀️';
  document.getElementById('themeLabel').textContent = isLight ? 'Dark' : 'Light';
  // Persist preference
  localStorage.setItem('skyTheme', isLight ? 'light' : 'dark');
}

// Restore saved preference on load
(function initTheme() {
  const saved = localStorage.getItem('skyTheme');
  if (saved === 'light') {
    document.body.classList.add('light-mode');
    document.getElementById('themeIcon').textContent  = '🌙';
    document.getElementById('themeLabel').textContent = 'Dark';
  }
})();

// ── Background Stars ───────────────────────────────────────────────────────
function makeStars() {
  const container = document.getElementById('stars');
  for (let i = 0; i < 120; i++) {
    const s = document.createElement('div');
    s.className = 'star';
    const size = Math.random() * 2.5 + .5;
    s.style.cssText = `
      left:${Math.random()*100}%;
      top:${Math.random()*70}%;
      width:${size}px; height:${size}px;
      --op:${Math.random()*.7+.3};
      --dur:${Math.random()*3+2}s;
      --delay:${Math.random()*4}s;
    `;
    container.appendChild(s);
  }
}
makeStars();

function makeClouds() {
  const container = document.getElementById('clouds');
  for (let i = 0; i < 5; i++) {
    const c = document.createElement('div');
    c.className = 'cloud';
    const w = Math.random() * 180 + 80;
    c.style.cssText = `
      top:${Math.random()*40+5}%;
      left:-200px;
      width:${w}px; height:${w*.35}px;
      opacity:${Math.random()*.12+.04};
      --cd:${Math.random()*60+30}s;
      animation-delay:${Math.random()*-60}s;
    `;
    container.appendChild(c);
  }
}
makeClouds();

// ── Quick Search ────────────────────────────────────────────────────────────
function quickSearch(city) {
  cityInput.value = city;
  getWeather();
}

// ── Error handling ──────────────────────────────────────────────────────────
function showError(msg) {
  errorText.textContent = msg;
  errorBanner.classList.add('show');
}
function dismissError() {
  errorBanner.classList.remove('show');
}

// ── Weather condition → theme class ─────────────────────────────────────────
function getThemeClass(weatherId) {
  if (weatherId >= 200 && weatherId < 300) return 'weather-storm';
  if (weatherId >= 300 && weatherId < 600) return 'weather-rain';
  if (weatherId >= 600 && weatherId < 700) return 'weather-snow';
  if (weatherId >= 700 && weatherId < 800) return 'weather-fog';
  if (weatherId === 800)                   return 'weather-clear';
  return 'weather-cloudy';
}

// ── Weather ID → emoji icon ──────────────────────────────────────────────────
function getWeatherIcon(id, isDay=true) {
  if (id >= 200 && id < 300) return '⛈️';
  if (id >= 300 && id < 400) return '🌦️';
  if (id >= 500 && id < 510) return '🌧️';
  if (id === 511)            return '🌨️';
  if (id >= 511 && id < 600) return '🌧️';
  if (id >= 600 && id < 700) return '❄️';
  if (id >= 700 && id < 800) return '🌫️';
  if (id === 800)            return isDay ? '☀️' : '🌕';
  if (id === 801)            return '🌤️';
  if (id === 802)            return '⛅';
  if (id >= 803)             return '☁️';
  return '🌡️';
}

// ── Wind direction degrees → label ──────────────────────────────────────────
function windDir(deg) {
  const dirs = ['N','NE','E','SE','S','SW','W','NW'];
  return dirs[Math.round(deg / 45) % 8];
}

// ── Pressure label ───────────────────────────────────────────────────────────
function pressureLabel(hPa) {
  if (hPa < 980) return '⬇ Very Low — storms possible';
  if (hPa < 1000) return '⬇ Low — unsettled';
  if (hPa < 1020) return '→ Normal';
  if (hPa < 1040) return '⬆ High — fair weather';
  return '⬆ Very High';
}

// ── Visibility label ─────────────────────────────────────────────────────────
function visibilityLabel(m) {
  if (m < 200)  return 'Dense fog';
  if (m < 1000) return 'Thick fog';
  if (m < 2000) return 'Moderate fog';
  if (m < 5000) return 'Hazy';
  if (m < 9000) return 'Moderate';
  return 'Clear';
}

// ── Format Unix time → HH:MM ─────────────────────────────────────────────────
function fmtTime(unix, offset=0) {
  const d = new Date((unix + offset) * 1000);
  const h = String(d.getUTCHours()).padStart(2,'0');
  const m = String(d.getUTCMinutes()).padStart(2,'0');
  return `${h}:${m}`;
}

// ── Sun arc animation ────────────────────────────────────────────────────────
function animateSunArc(sunrise, sunset, offset) {
  const now     = Date.now() / 1000;
  const rise    = sunrise + offset;
  const set     = sunset  + offset;
  const total   = set - rise;
  const elapsed = now - rise;
  const pct     = Math.max(0, Math.min(1, elapsed / total));

  const arcLen = 300;
  document.getElementById('sunArcFill').style.strokeDashoffset = arcLen * (1 - pct);

  // Move sun dot along the arc path (parametric quadratic bezier)
  const t  = pct;
  const P0 = {x:10,  y:100};
  const P1 = {x:100, y:10};
  const P2 = {x:190, y:100};
  const cx = (1-t)*(1-t)*P0.x + 2*(1-t)*t*P1.x + t*t*P2.x;
  const cy = (1-t)*(1-t)*P0.y + 2*(1-t)*t*P1.y + t*t*P2.y;
  document.getElementById('sunDot').setAttribute('cx', cx.toFixed(1));
  document.getElementById('sunDot').setAttribute('cy', cy.toFixed(1));

  const pctText = pct >= 1 ? 'Sun has set' :
                  pct <= 0 ? 'Before sunrise' :
                  `${Math.round(pct*100)}% through the day`;
  document.getElementById('sunPct').textContent = pctText;
}

// ── Temperature → % on spectrum (−20 to 50°C range) ──────────────────────────
function tempToSpectrum(t) {
  const min = -20, max = 50;
  return Math.max(2, Math.min(97, ((t - min) / (max - min)) * 100));
}

// ── Safety Analysis ───────────────────────────────────────────────────────────
function analyzeSafety(data) {
  const temp      = data.main.temp;
  const windSpeed = data.wind.speed;
  const rain      = data.rain ? (data.rain['1h'] || 0) : 0;
  const humidity  = data.main.humidity;
  const vis       = data.visibility || 10000;
  const id        = data.weather[0].id;

  let riskLevel = 'low';
  let messages  = [];

  const bump = (level) => {
    if (level === 'high') riskLevel = 'high';
    else if (level === 'medium' && riskLevel !== 'high') riskLevel = 'medium';
  };

  // Temperature
  if (temp > 40)      { bump('high');   messages.push({ icon:'🔥', text:'Extreme heat warning! Stay indoors during peak hours. Risk of heatstroke.', type:'danger' }); }
  else if (temp > 35) { bump('high');   messages.push({ icon:'☀️', text:'Very high temperature. Stay hydrated and avoid prolonged outdoor exposure.', type:'danger' }); }
  else if (temp < -5) { bump('high');   messages.push({ icon:'❄️', text:'Severe frost warning. Dress in layers. Risk of hypothermia with prolonged exposure.', type:'danger' }); }
  else if (temp < 2)  { bump('high');   messages.push({ icon:'🧊', text:'Freezing conditions. Watch for black ice on roads. Wear warm clothing.', type:'danger' }); }
  else if (temp > 30) { bump('medium'); messages.push({ icon:'🌡️', text:'High temperature. Stay hydrated and take shade breaks if outdoors.', type:'warn' }); }
  else if (temp < 8)  { bump('medium'); messages.push({ icon:'🧥', text:'Cold conditions. Dress warmly, especially if spending time outdoors.', type:'warn' }); }

  // Thunderstorm
  if (id >= 200 && id < 300) {
    bump('high');
    messages.push({ icon:'⛈️', text:'Thunderstorm alert! Seek shelter immediately. Avoid open areas, tall trees and metal objects.', type:'danger' });
  }

  // Rain
  if (rain > 10)     { bump('high');   messages.push({ icon:'🌊', text:'Heavy rainfall. Risk of flash flooding. Avoid driving through water.', type:'danger' }); }
  else if (rain > 5) { bump('medium'); messages.push({ icon:'🌧️', text:'Moderate rain. Drive carefully and carry waterproof gear.', type:'warn' }); }
  else if (rain > 0) {                 messages.push({ icon:'☂️', text:'Light rain expected. Carry an umbrella.', type:'warn' }); }

  // Wind
  if (windSpeed > 20)    { bump('high');   messages.push({ icon:'💨', text:'Dangerous wind speeds! Secure all loose objects. Avoid elevated structures.', type:'danger' }); }
  else if (windSpeed > 15) { bump('high'); messages.push({ icon:'🌬️', text:'Strong winds. Be cautious outdoors; risk of falling debris.', type:'danger' }); }
  else if (windSpeed > 10) { bump('medium'); messages.push({ icon:'💨', text:'Moderate winds. Hold onto lightweight items outdoors.', type:'warn' }); }

  // Humidity
  if (humidity > 85 && temp > 28) { bump('medium'); messages.push({ icon:'💦', text:'High humidity combined with heat creates uncomfortable feels-like temperature. Hydrate frequently.', type:'warn' }); }

  // Visibility
  if (vis < 500)  { bump('high');   messages.push({ icon:'🌫️', text:'Severe fog. Driving is dangerous. Use fog lights if you must travel.', type:'danger' }); }
  else if (vis < 2000) { bump('medium'); messages.push({ icon:'😶‍🌫️', text:'Poor visibility due to fog or haze. Drive slowly with headlights on.', type:'warn' }); }

  // Snow / Ice
  if (id >= 600 && id < 700) { bump('high'); messages.push({ icon:'🌨️', text:'Snowfall expected. Roads may be slippery. Allow extra travel time.', type:'danger' }); }

  if (messages.length === 0) {
    messages.push({ icon:'✅', text:'Weather conditions are safe and pleasant. Enjoy your day!', type:'safe' });
  }

  return { riskLevel, messages };
}

// ── Main fetch function ────────────────────────────────────────────────────────
async function getWeather() {
  const city = cityInput.value.trim();
  if (!city) { showError('Please enter a city name.'); return; }

  dismissError();
  results.classList.remove('show');
  loader.classList.add('show');

  try {
    const res = await fetch(`${API_URL}?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`);
    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.message || 'City not found');
    }
    const data = await res.json();
    console.log('Weather API:', data);
    renderAll(data);
  } catch (err) {
    console.error(err);
    showError(`${err.message}. Check the city name and try again.`);
  } finally {
    loader.classList.remove('show');
  }
}

// ── Render everything ──────────────────────────────────────────────────────────
function renderAll(data) {
  const temp      = data.main.temp;
  const feelsLike = data.main.feels_like;
  const humidity  = data.main.humidity;
  const windSpeed = data.wind.speed;
  const windDeg   = data.wind.deg || 0;
  const pressure  = data.main.pressure;
  const visibility= data.visibility || 10000;
  const clouds    = data.clouds?.all || 0;
  const rain      = data.rain ? (data.rain['1h'] || 0) : 0;
  const id        = data.weather[0].id;
  const desc      = data.weather[0].description;
  const sunrise   = data.sys.sunrise;
  const sunset    = data.sys.sunset;
  const tzOffset  = data.timezone;
  const isDay     = Date.now()/1000 > sunrise && Date.now()/1000 < sunset;

  // Body theme
  const themeClasses = ['weather-default','weather-clear','weather-cloudy','weather-rain','weather-storm','weather-snow','weather-fog'];
  document.body.classList.remove(...themeClasses);
  document.body.classList.add(getThemeClass(id));

  // ── Hero ──
  document.getElementById('heroCity').textContent    = data.name;
  document.getElementById('heroCountry').textContent = `${data.sys.country} · ${data.coord.lat.toFixed(2)}°, ${data.coord.lon.toFixed(2)}°`;
  document.getElementById('heroCondition').textContent = desc;
  document.getElementById('heroTemp').textContent    = `${Math.round(temp)}°C`;
  document.getElementById('heroFeels').textContent   = `${Math.round(feelsLike)}°C`;
  document.getElementById('heroBigIcon').textContent = getWeatherIcon(id, isDay);
  document.getElementById('heroHigh').textContent    = `${Math.round(data.main.temp_max)}°C`;
  document.getElementById('heroLow').textContent     = `${Math.round(data.main.temp_min)}°C`;

  // ── Stats ──
  document.getElementById('sHumidity').textContent   = `${humidity}%`;
  document.getElementById('sWind').textContent       = `${windSpeed} m/s ${windDir(windDeg)}`;
  document.getElementById('sPressure').textContent   = `${pressure} hPa`;
  document.getElementById('sPressureSub').textContent= pressureLabel(pressure);
  document.getElementById('sVisibility').textContent = `${(visibility/1000).toFixed(1)} km`;
  document.getElementById('sVisibilitySub').textContent = visibilityLabel(visibility);
  document.getElementById('sRain').textContent       = `${rain} mm`;
  document.getElementById('sRainSub').textContent    = rain > 10 ? '⚠ Heavy rain' : rain > 2 ? 'Moderate' : rain > 0 ? 'Light rain' : 'No rain';
  document.getElementById('sCloud').textContent      = `${clouds}%`;

  // Bars
  setTimeout(() => {
    document.getElementById('sHumidityBar').style.width = humidity + '%';
    document.getElementById('sCloudBar').style.width    = clouds + '%';
  }, 100);

  // Wind compass
  document.getElementById('compassNeedle').style.transform = `translate(-50%,-50%) rotate(${windDeg}deg)`;

  // ── Sun arc ──
  document.getElementById('sunRise').textContent = fmtTime(sunrise, tzOffset);
  document.getElementById('sunSet').textContent  = fmtTime(sunset,  tzOffset);
  animateSunArc(sunrise, sunset, tzOffset);

  // ── Safety ──
  const safety = analyzeSafety(data);
  const badge  = document.getElementById('riskBadge');
  badge.textContent = safety.riskLevel.toUpperCase();
  badge.className   = `risk-badge ${safety.riskLevel}`;

  const msgsEl = document.getElementById('safetyMessages');
  msgsEl.innerHTML = safety.messages.map((m, i) =>
    `<div class="safety-msg ${m.type}" style="animation-delay:${i*.08}s">
       <span class="msg-icon">${m.icon}</span>
       <span>${m.text}</span>
     </div>`
  ).join('');

  // ── Temp spectrum ──
  const actPct = tempToSpectrum(temp);
  const felPct = tempToSpectrum(feelsLike);
  setTimeout(() => {
    document.getElementById('tsActual').style.left = actPct + '%';
    document.getElementById('tsFeels').style.left  = felPct + '%';
  }, 200);
  document.getElementById('tsActualLabel').textContent = `${Math.round(temp)}°C`;
  document.getElementById('tsFeelsLabel').textContent  = `${Math.round(feelsLike)}°C feels`;

  // Show results
  results.classList.add('show');
}