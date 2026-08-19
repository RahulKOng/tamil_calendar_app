/**
 * Main WebApp Controller & State Manager
 */

const AppState = {
  currentDate: new Date(),
  currentCity: PanchangamEngine.DEFAULT_CITIES[0], // Default Chennai
  currentLang: 'ta', // Default Tamil
  currentTheme: 'light',
  currentTab: 'daily',
  monthFilter: 'all',
  searchQuery: ''
};

document.addEventListener('DOMContentLoaded', () => {
  initApp();
});

function initApp() {
  // Load saved preferences if any
  const savedLang = localStorage.getItem('tc_lang');
  if (savedLang) AppState.currentLang = savedLang;

  const savedTheme = localStorage.getItem('tc_theme');
  if (savedTheme) {
    AppState.currentTheme = savedTheme;
    document.documentElement.setAttribute('data-theme', savedTheme);
  }

  const savedCityId = localStorage.getItem('tc_city');
  if (savedCityId) {
    const found = PanchangamEngine.DEFAULT_CITIES.find(c => c.id === savedCityId);
    if (found) AppState.currentCity = found;
  }

  setupEventListeners();
  CalendarMaker.init();
  updateStaticTexts();
  renderAllViews();
  registerServiceWorker();
}

function setupEventListeners() {
  // Language Switcher
  const langBtn = document.getElementById('btn-lang-toggle');
  if (langBtn) {
    langBtn.addEventListener('click', () => {
      AppState.currentLang = (AppState.currentLang === 'ta') ? 'en' : 'ta';
      localStorage.setItem('tc_lang', AppState.currentLang);
      updateStaticTexts();
      renderAllViews();
    });
  }

  // Theme Switcher
  const themeBtn = document.getElementById('btn-theme-toggle');
  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      AppState.currentTheme = (AppState.currentTheme === 'light') ? 'dark' : 'light';
      document.documentElement.setAttribute('data-theme', AppState.currentTheme);
      localStorage.setItem('tc_theme', AppState.currentTheme);
    });
  }

  // City Selector
  const citySelect = document.getElementById('city-select');
  if (citySelect) {
    citySelect.innerHTML = PanchangamEngine.DEFAULT_CITIES.map(c => 
      `<option value="${c.id}" ${c.id === AppState.currentCity.id ? 'selected' : ''}>${c.name}</option>`
    ).join('');

    citySelect.addEventListener('change', (e) => {
      const selected = PanchangamEngine.DEFAULT_CITIES.find(c => c.id === e.target.value);
      if (selected) {
        AppState.currentCity = selected;
        localStorage.setItem('tc_city', selected.id);
        renderAllViews();
      }
    });
  }

  // GPS Auto Detect
  const btnGps = document.getElementById('btn-gps-detect');
  if (btnGps) {
    btnGps.addEventListener('click', autoDetectLocation);
  }

  // Navigation Tabs
  const tabBtns = document.querySelectorAll('.tab-btn');
  tabBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      tabBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      AppState.currentTab = btn.dataset.tab;
      showActiveTab(AppState.currentTab);
    });
  });

  // Date Navigation (Daily View)
  document.getElementById('btn-prev-day')?.addEventListener('click', () => changeDate(-1));
  document.getElementById('btn-next-day')?.addEventListener('click', () => changeDate(1));
  document.getElementById('btn-today')?.addEventListener('click', () => {
    AppState.currentDate = new Date();
    renderAllViews();
  });

  // Monthly View Date Navigation
  document.getElementById('btn-prev-month')?.addEventListener('click', () => changeMonth(-1));
  document.getElementById('btn-next-month')?.addEventListener('click', () => changeMonth(1));

  // Monthly Filter Pills
  const filterPills = document.querySelectorAll('.filter-pill');
  filterPills.forEach(pill => {
    pill.addEventListener('click', () => {
      filterPills.forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      AppState.monthFilter = pill.dataset.filter;
      renderMonthlyGrid();
    });
  });

  // Studio Controls
  ['studio-year', 'studio-month', 'studio-theme', 'studio-caption'].forEach(id => {
    document.getElementById(id)?.addEventListener('input', () => {
      CalendarMaker.renderCalendar();
    });
  });
  document.getElementById('btn-download-studio')?.addEventListener('click', CalendarMaker.downloadCalendarImage);

  // Search input
  const searchInput = document.getElementById('panchangam-search');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      AppState.searchQuery = e.target.value.toLowerCase().trim();
      renderSearchResults();
    });
  }
}

function showActiveTab(tabId) {
  document.querySelectorAll('.tab-content-panel').forEach(panel => {
    panel.style.display = (panel.id === `panel-${tabId}`) ? 'block' : 'none';
  });

  if (tabId === 'studio') {
    setTimeout(CalendarMaker.renderCalendar, 50);
  } else if (tabId === 'monthly') {
    renderMonthlyGrid();
  } else if (tabId === 'muhurtham') {
    renderMuhurthamList();
  } else if (tabId === 'horai') {
    renderGowriHoraiTab();
  }
}

function changeDate(delta) {
  const d = new Date(AppState.currentDate);
  d.setDate(d.getDate() + delta);
  AppState.currentDate = d;
  renderDailySheet();
}

function changeMonth(delta) {
  const d = new Date(AppState.currentDate);
  d.setMonth(d.getMonth() + delta);
  AppState.currentDate = d;
  renderMonthlyGrid();
}

function autoDetectLocation() {
  if ("geolocation" in navigator) {
    navigator.geolocation.getCurrentPosition((pos) => {
      const lat = pos.coords.latitude;
      const lng = pos.coords.longitude;
      const tz = -(new Date().getTimezoneOffset() / 60);

      AppState.currentCity = {
        id: "custom",
        name: `Current GPS (${lat.toFixed(2)}°, ${lng.toFixed(2)}°)`,
        lat: lat,
        lng: lng,
        tz: tz,
        currency: "INR",
        symbol: "₹"
      };

      const citySelect = document.getElementById('city-select');
      if (citySelect) {
        citySelect.innerHTML += `<option value="custom" selected>${AppState.currentCity.name}</option>`;
      }
      renderAllViews();
      alert(`Location updated to GPS coordinates! Timings recalculated for Sunrise at your exact latitude.`);
    }, (err) => {
      alert("Could not access GPS location. Using selected city instead.");
    });
  }
}

function updateStaticTexts() {
  const lang = AppState.currentLang;
  const t = Translations[lang];

  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    if (t[key]) {
      el.textContent = t[key];
    }
  });

  const langBtn = document.getElementById('btn-lang-toggle');
  if (langBtn) {
    langBtn.textContent = (lang === 'ta') ? "English" : "தமிழ்";
  }
}

function renderAllViews() {
  renderDailySheet();
  renderMonthlyGrid();
  renderDiasporaNotice();
}

function renderDiasporaNotice() {
  const banner = document.getElementById('diaspora-banner-text');
  if (!banner) return;
  const isTa = AppState.currentLang === 'ta';
  const notice = isTa ? Translations.ta.diasporaNotice : Translations.en.diasporaNotice;
  banner.innerHTML = `🌍 <strong>${notice}</strong> ${AppState.currentCity.name} (UTC ${AppState.currentCity.tz >= 0 ? '+' : ''}${AppState.currentCity.tz})`;
}

function renderDailySheet() {
  const isTa = AppState.currentLang === 'ta';
  const pData = PanchangamEngine.calculatePanchangam(AppState.currentDate, AppState.currentCity);

  // Sheet Header
  document.getElementById('sheet-greg-month').textContent = `${pData.gregorian.monthNameEn} ${pData.gregorian.year}`;
  document.getElementById('sheet-tamil-year').textContent = isTa ? pData.tamil.yearName : `Tamil Year: ${pData.tamil.yearName}`;

  // Big Hero Date
  document.getElementById('hero-greg-day').textContent = pData.gregorian.day;
  document.getElementById('hero-day-name').textContent = isTa ? pData.gregorian.dayNameTa : pData.gregorian.dayNameEn;
  document.getElementById('hero-tamil-month').textContent = isTa ? pData.tamil.monthTa : pData.tamil.month;
  document.getElementById('hero-tamil-date').textContent = pData.tamil.date;

  // Auspicious Alerts
  const alertContainer = document.getElementById('sheet-special-alert');
  if (alertContainer) {
    if (pData.observances.festivalNameTa || pData.observances.isMuhurtham || pData.observances.specialTags.length > 0) {
      alertContainer.style.display = 'flex';
      const tags = pData.observances.specialTags.map(t => isTa ? t.ta : t.en).join(' • ');
      const fest = isTa ? pData.observances.festivalNameTa : pData.observances.festivalNameEn;
      alertContainer.innerHTML = `<span>🚩</span> <div><strong>${fest || ''}</strong> ${tags ? `(${tags})` : ''}</div>`;
    } else {
      alertContainer.style.display = 'none';
    }
  }

  // Auspicious Timings
  document.getElementById('val-nalla-neram').innerHTML = `
    <div>🌅 ${isTa ? 'காலை' : 'Morning'}: ${pData.timings.nallaNeramMorning}</div>
    <div>🌇 ${isTa ? 'மாலை' : 'Evening'}: ${pData.timings.nallaNeramEvening}</div>
  `;
  document.getElementById('val-rahu-kalam').textContent = pData.timings.rahuKalam;
  document.getElementById('val-yamagandam').textContent = pData.timings.yamagandam;
  document.getElementById('val-kuligai').textContent = pData.timings.kuligai;

  // Panchangam Core Table
  document.getElementById('val-tithi').textContent = isTa ? `${pData.panchangam.tithi.nameTa} (${pData.panchangam.tithi.pakshaTa})` : `${pData.panchangam.tithi.nameEn} (${pData.panchangam.tithi.paksha})`;
  document.getElementById('val-nakshatram').textContent = isTa ? pData.panchangam.nakshatra.nameTa : pData.panchangam.nakshatra.nameEn;
  document.getElementById('val-yogam').textContent = pData.panchangam.yogam;
  document.getElementById('val-karanam').textContent = pData.panchangam.karanam;
  document.getElementById('val-soolam').textContent = isTa ? `${pData.soolam.soolamTa} (பரிகாரம்: ${pData.soolam.parigaramTa})` : `${pData.soolam.soolamEn} (Remedy: ${pData.soolam.parigaramEn})`;
  document.getElementById('val-chandrashtamam').textContent = isTa ? `${pData.chandrashtamam.ta} ராசி` : `${pData.chandrashtamam.en}`;
  document.getElementById('val-sunrise-sunset').textContent = `🌅 ${pData.astronomical.sunTimes.sunriseFormatted}  |  🌇 ${pData.astronomical.sunTimes.sunsetFormatted}`;
}

function renderMonthlyGrid() {
  const isTa = AppState.currentLang === 'ta';
  const year = AppState.currentDate.getFullYear();
  const month = AppState.currentDate.getMonth() + 1;

  document.getElementById('month-view-title').textContent = `${AppState.currentDate.toLocaleString('default', { month: 'long' })} ${year}`;

  const monthData = PanchangamEngine.getMonthPanchangam(year, month, AppState.currentCity);
  const grid = document.getElementById('month-grid-cells');
  if (!grid) return;

  grid.innerHTML = '';

  const firstDow = new Date(year, month - 1, 1).getDay();
  // Empty padding cells
  for (let i = 0; i < firstDow; i++) {
    grid.innerHTML += `<div class="grid-day-cell empty-cell" style="opacity: 0.2; pointer-events: none;"></div>`;
  }

  const today = new Date();
  const isCurrentMonth = (today.getFullYear() === year && today.getMonth() + 1 === month);

  monthData.forEach(day => {
    const isToday = isCurrentMonth && (today.getDate() === day.gregorian.day);
    const filter = AppState.monthFilter;

    // Check filter match
    let matchesFilter = true;
    if (filter === 'muhurtham') matchesFilter = day.observances.isMuhurtham;
    else if (filter === 'amavasai') matchesFilter = day.panchangam.tithi.index === 29;
    else if (filter === 'pournami') matchesFilter = day.panchangam.tithi.index === 14;
    else if (filter === 'pradosham') matchesFilter = (day.panchangam.tithi.index === 12 || day.panchangam.tithi.index === 27);
    else if (filter === 'sashti') matchesFilter = (day.panchangam.tithi.index === 5 || day.panchangam.tithi.index === 20);
    else if (filter === 'ekadashi') matchesFilter = (day.panchangam.tithi.index === 10 || day.panchangam.tithi.index === 25);
    else if (filter === 'holidays') matchesFilter = day.observances.isGovtHoliday;
    else if (filter === 'festivals') matchesFilter = day.observances.festivalNameTa != null;

    let badgeHtml = '';
    if (day.observances.isMuhurtham) {
      badgeHtml += `<span class="cell-badge muhurtham">★ ${isTa ? 'முகூர்த்தம்' : 'Muhurtham'}</span>`;
    }
    if (day.panchangam.tithi.index === 14) {
      badgeHtml += `<span class="cell-badge pournami">● ${isTa ? 'பௌர்ணமி' : 'Pournami'}</span>`;
    }
    if (day.panchangam.tithi.index === 29) {
      badgeHtml += `<span class="cell-badge amavasai">● ${isTa ? 'அமாவாசை' : 'Amavasai'}</span>`;
    }
    if (day.observances.festivalNameTa) {
      badgeHtml += `<span class="cell-badge festival">${isTa ? day.observances.festivalNameTa : day.observances.festivalNameEn}</span>`;
    }

    const cellHtml = `
      <div class="grid-day-cell ${isToday ? 'today-cell' : ''} ${day.observances.isMuhurtham ? 'muhurtham-cell' : ''}" 
           style="${matchesFilter ? '' : 'opacity: 0.25;'}"
           onclick="selectGridDate(${day.gregorian.year}, ${day.gregorian.month}, ${day.gregorian.day})">
        <div class="cell-top-row">
          <span class="cell-greg-day">${day.gregorian.day}</span>
          <span class="cell-tamil-day">${day.tamil.monthTa.substring(0, 3)} ${day.tamil.date}</span>
        </div>
        <div class="cell-star">${isTa ? day.panchangam.nakshatra.nameTa : day.panchangam.nakshatra.nameEn}</div>
        <div class="cell-badge-container">
          ${badgeHtml}
        </div>
      </div>
    `;
    grid.innerHTML += cellHtml;
  });
}

function selectGridDate(year, month, day) {
  AppState.currentDate = new Date(year, month - 1, day);
  AppState.currentTab = 'daily';
  document.querySelectorAll('.tab-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.tab === 'daily');
  });
  showActiveTab('daily');
  renderDailySheet();
}

function renderMuhurthamList() {
  const isTa = AppState.currentLang === 'ta';
  const year = AppState.currentDate.getFullYear();
  const container = document.getElementById('muhurtham-list-container');
  if (!container) return;

  container.innerHTML = `
    <div style="margin-bottom: 1.5rem; text-align: center;">
      <h2>👑 ${year} ${isTa ? 'தமிழ் சுப முகூர்த்த நாட்கள்' : 'Tamil Suba Muhurtham Dates'}</h2>
      <p style="color: var(--text-muted);">${isTa ? 'திருமணம், கிரகப்பிரவேசம் மற்றும் சுப நிகழ்வுகளுக்குரிய சிறப்பான நாட்கள்' : 'Auspicious wedding and housewarming days calibrated with Thithi and Nakshatra'}</p>
    </div>
  `;

  let totalMuhurthams = 0;
  let rowsHtml = '';

  for (let m = 1; m <= 12; m++) {
    const monthData = PanchangamEngine.getMonthPanchangam(year, m, AppState.currentCity);
    const muhurthamDays = monthData.filter(d => d.observances.isMuhurtham);

    if (muhurthamDays.length > 0) {
      const monthName = new Date(year, m - 1, 1).toLocaleString('default', { month: 'long' });
      rowsHtml += `<h3 style="color: var(--deep-maroon); margin: 1.5rem 0 0.5rem 0; border-bottom: 2px solid var(--primary-gold); padding-bottom: 4px;">${monthName} ${year}</h3>`;
      rowsHtml += `<div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 1rem;">`;

      muhurthamDays.forEach(d => {
        totalMuhurthams++;
        rowsHtml += `
          <div class="service-card" style="text-align: left; padding: 1rem; border-color: var(--border-color);">
            <div style="font-weight: 800; font-size: 1.1rem; color: var(--deep-maroon);">
              ${d.gregorian.monthNameEn} ${d.gregorian.day} (${d.gregorian.dayNameEn})
            </div>
            <div style="font-weight: 700; color: #b45309; font-size: 0.9rem;">
              ${d.tamil.monthTa} ${d.tamil.date} • ${d.observances.muhurthamType}
            </div>
            <div style="font-size: 0.85rem; color: var(--text-muted); margin-top: 4px;">
              ⭐ ${isTa ? d.panchangam.nakshatra.nameTa : d.panchangam.nakshatra.nameEn} | 🌙 ${isTa ? d.panchangam.tithi.nameTa : d.panchangam.tithi.nameEn}
            </div>
            <button class="btn-primary-cta" style="margin-top: 0.75rem; padding: 0.4rem 0.8rem; font-size: 0.85rem;" onclick="openBookingModal('wedding', '${d.gregorian.formatted}')">
              ${isTa ? 'புரோகிதர் / மண்டபம் கோருக' : 'Book Priest / Venue'}
            </button>
          </div>
        `;
      });
      rowsHtml += `</div>`;
    }
  }

  container.innerHTML += rowsHtml;
}

function renderGowriHoraiTab() {
  const isTa = AppState.currentLang === 'ta';
  const pData = PanchangamEngine.calculatePanchangam(AppState.currentDate, AppState.currentCity);

  const gowriContainer = document.getElementById('gowri-list-table');
  if (gowriContainer) {
    gowriContainer.innerHTML = pData.gowriPanchangam.map(g => `
      <tr style="${g.isGood ? 'background: rgba(34, 197, 94, 0.08);' : ''}">
        <td style="font-weight: 700;">${g.timeRange}</td>
        <td style="font-weight: 800; color: ${g.isGood ? '#15803d' : '#b91c1c'};">${isTa ? g.gowriTa : g.gowri}</td>
        <td>${g.isGood ? '✅ ' + (isTa ? 'சுப நேரம்' : 'Auspicious') : '⚠️ ' + (isTa ? 'தவிர்க்கவும்' : 'Inauspicious')}</td>
      </tr>
    `).join('');
  }

  const horaiContainer = document.getElementById('horai-list-table');
  if (horaiContainer) {
    horaiContainer.innerHTML = pData.horai.map(h => `
      <tr style="${h.isGood ? 'background: rgba(34, 197, 94, 0.08);' : ''}">
        <td style="font-weight: 700;">${h.timeRange}</td>
        <td style="font-weight: 800; color: ${h.isGood ? '#15803d' : '#475569'};">${isTa ? h.planetTa : h.planetEn}</td>
        <td>${h.isGood ? '⭐ ' + (isTa ? 'சுப காரியங்களுக்கு நன்று' : 'Good for auspicious starts') : 'ー'}</td>
      </tr>
    `).join('');
  }
}

// Modal & WhatsApp Lead Dispatch Engine
function openBookingModal(serviceKey = 'horoscope', prefilledDate = '') {
  const modal = document.getElementById('booking-modal');
  if (modal) {
    modal.style.display = 'flex';
    if (prefilledDate) {
      const notes = document.getElementById('booking-notes');
      if (notes) notes.value = `Inquiry for date: ${prefilledDate}`;
    }
  }
}

function closeBookingModal() {
  const modal = document.getElementById('booking-modal');
  if (modal) modal.style.display = 'none';
}

function handleBookingSubmit(e) {
  e.preventDefault();
  const name = document.getElementById('booking-name')?.value;
  const phone = document.getElementById('booking-phone')?.value;
  const service = document.getElementById('booking-service')?.value;
  const city = document.getElementById('booking-city')?.value || AppState.currentCity.name;
  const notes = document.getElementById('booking-notes')?.value || '';

  const message = `*🕉️ Tamil Calendar Pro - Service Booking Inquiry*\n\n` +
    `*Name:* ${name}\n` +
    `*Phone:* ${phone}\n` +
    `*Service:* ${service}\n` +
    `*Location:* ${city}\n` +
    `*Selected Date/Notes:* ${notes}\n\n` +
    `_Sent via Tamil Calendar & Panchangam Pro WebApp_`;

  // WhatsApp Deep Link Routing (Configure with your business / aggregator number)
  const businessPhone = "919876543210"; 
  const waUrl = `https://api.whatsapp.com/send?phone=${businessPhone}&text=${encodeURIComponent(message)}`;
  
  window.open(waUrl, '_blank');
  closeBookingModal();
  alert("Thank you! Redirecting to WhatsApp to complete your consultation booking.");
}

// Offline PWA Service Worker Registration
function registerServiceWorker() {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js')
      .then(() => console.log('PWA Service Worker Active'))
      .catch(err => console.log('SW registration error:', err));
  }
}
