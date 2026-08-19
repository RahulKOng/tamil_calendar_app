/**
 * Zero-Maintenance Pure Mathematical Panchangam & Tamil Calendar Engine
 * Covers 100+ years past and future automatically based on astronomical algorithms.
 * Calculates Sun/Moon Longitude, Lahiri Ayanamsa, Tithi, Nakshatram, Yogam, Karanam,
 * Dynamic Sunrise/Sunset for any world location, Rahu Kalam, Yamagandam, Kuligai,
 * Gowri Panchangam, Suba Horai, Chandrashtamam, and Muhurtham suitability.
 */

const PanchangamEngine = (() => {
  const DEG_TO_RAD = Math.PI / 180;
  const RAD_TO_DEG = 180 / Math.PI;

  const NAKSHATRAS = [
    { id: 0, en: "Ashwini", ta: "அஸ்வினி", rasi: 0 },
    { id: 1, en: "Bharani", ta: "பரணி", rasi: 0 },
    { id: 2, en: "Krittika", ta: "கார்த்திகை", rasi: 1 },
    { id: 3, en: "Rohini", ta: "ரோகிணி", rasi: 1 },
    { id: 4, en: "Mrigashira", ta: "மிருகசீரிடம்", rasi: 2 },
    { id: 5, en: "Ardra (Thiruvathirai)", ta: "திருவாதிரை", rasi: 2 },
    { id: 6, en: "Punarvasu (Punarpusam)", ta: "புனர்பூசம்", rasi: 3 },
    { id: 7, en: "Pushya (Poosam)", ta: "பூசம்", rasi: 3 },
    { id: 8, en: "Ashlesha (Ayilyam)", ta: "ஆயில்யம்", rasi: 3 },
    { id: 9, en: "Magha (Makam)", ta: "மகம்", rasi: 4 },
    { id: 10, en: "Purva Phalguni (Pooram)", ta: "பூரம்", rasi: 4 },
    { id: 11, en: "Uttara Phalguni (Uthiram)", ta: "உத்திரம்", rasi: 5 },
    { id: 12, en: "Hasta (Hastham)", ta: "அஸ்தம்", rasi: 5 },
    { id: 13, en: "Chitra (Chithirai)", ta: "சித்திரை", rasi: 6 },
    { id: 14, en: "Swati (Swathi)", ta: "சுவாதி", rasi: 6 },
    { id: 15, en: "Vishakha (Visakam)", ta: "விசாகம்", rasi: 7 },
    { id: 16, en: "Anuradha (Anusham)", ta: "அனுஷம்", rasi: 7 },
    { id: 17, en: "Jyeshtha (Kettai)", ta: "கேட்டை", rasi: 7 },
    { id: 18, en: "Mula (Moolam)", ta: "மூலம்", rasi: 8 },
    { id: 19, en: "Purva Ashadha (Pooradam)", ta: "பூராடம்", rasi: 8 },
    { id: 20, en: "Uttara Ashadha (Uthiradam)", ta: "உத்திராடம்", rasi: 9 },
    { id: 21, en: "Shravana (Thiruvonam)", ta: "திருவோணம்", rasi: 9 },
    { id: 22, en: "Dhanishta (Avittam)", ta: "அவிட்டம்", rasi: 10 },
    { id: 23, en: "Shatabhisha (Sadhayam)", ta: "சதயம்", rasi: 10 },
    { id: 24, en: "Purva Bhadrapada (Poorattathi)", ta: "பூரட்டாதி", rasi: 11 },
    { id: 25, en: "Uttara Bhadrapada (Uthirattathi)", ta: "உத்திரட்டாதி", rasi: 11 },
    { id: 26, en: "Revati (Revathi)", ta: "ரேவதி", rasi: 11 }
  ];

  const TITHIS = [
    { id: 0, en: "Shukla Prathama", ta: "சுக்கில பிரதமை", paksha: "Valarpirai" },
    { id: 1, en: "Shukla Dvitiya", ta: "சுக்கில துவிதியை", paksha: "Valarpirai" },
    { id: 2, en: "Shukla Tritiya", ta: "சுக்கில திருதியை", paksha: "Valarpirai" },
    { id: 3, en: "Shukla Chaturthi", ta: "சுக்கில சதுர்த்தி", paksha: "Valarpirai" },
    { id: 4, en: "Shukla Panchami", ta: "சுக்கில பஞ்சமி", paksha: "Valarpirai" },
    { id: 5, en: "Shukla Shashthi", ta: "சுக்கில சஷ்டி", paksha: "Valarpirai" },
    { id: 6, en: "Shukla Saptami", ta: "சுக்கில சப்தமி", paksha: "Valarpirai" },
    { id: 7, en: "Shukla Ashtami", ta: "சுக்கில அஷ்டமி", paksha: "Valarpirai" },
    { id: 8, en: "Shukla Navami", ta: "சுக்கில நவமி", paksha: "Valarpirai" },
    { id: 9, en: "Shukla Dashami", ta: "சுக்கில தசமி", paksha: "Valarpirai" },
    { id: 10, en: "Shukla Ekadashi", ta: "சுக்கில ஏகாதசி", paksha: "Valarpirai" },
    { id: 11, en: "Shukla Dvadashi", ta: "சுக்கில துவாதசி", paksha: "Valarpirai" },
    { id: 12, en: "Shukla Trayodashi", ta: "சுக்கில திரயோதசி", paksha: "Valarpirai" },
    { id: 13, en: "Shukla Chaturdashi", ta: "சுக்கில சதுர்த்தசி", paksha: "Valarpirai" },
    { id: 14, en: "Pournami (Purnima)", ta: "பௌர்ணமி", paksha: "Valarpirai" },
    { id: 15, en: "Krishna Prathama", ta: "கிருஷ்ண பிரதமை", paksha: "Theipirai" },
    { id: 16, en: "Krishna Dvitiya", ta: "கிருஷ்ண துவிதியை", paksha: "Theipirai" },
    { id: 17, en: "Krishna Tritiya", ta: "கிருஷ்ண திருதியை", paksha: "Theipirai" },
    { id: 18, en: "Krishna Chaturthi", ta: "கிருஷ்ண சதுர்த்தி", paksha: "Theipirai" },
    { id: 19, en: "Krishna Panchami", ta: "கிருஷ்ண பஞ்சமி", paksha: "Theipirai" },
    { id: 20, en: "Krishna Shashthi", ta: "கிருஷ்ண சஷ்டி", paksha: "Theipirai" },
    { id: 21, en: "Krishna Saptami", ta: "கிருஷ்ண சப்தமி", paksha: "Theipirai" },
    { id: 22, en: "Krishna Ashtami", ta: "கிருஷ்ண அஷ்டமி", paksha: "Theipirai" },
    { id: 23, en: "Krishna Navami", ta: "கிருஷ்ண நவமி", paksha: "Theipirai" },
    { id: 24, en: "Krishna Dashami", ta: "கிருஷ்ண தசமி", paksha: "Theipirai" },
    { id: 25, en: "Krishna Ekadashi", ta: "கிருஷ்ண ஏகாதசி", paksha: "Theipirai" },
    { id: 26, en: "Krishna Dvadashi", ta: "கிருஷ்ண துவாதசி", paksha: "Theipirai" },
    { id: 27, en: "Krishna Trayodashi", ta: "கிருஷ்ண திரயோதசி", paksha: "Theipirai" },
    { id: 28, en: "Krishna Chaturdashi", ta: "கிருஷ்ண சதுர்த்தசி", paksha: "Theipirai" },
    { id: 29, en: "Amavasai (Amavasya)", ta: "அமாவாசை", paksha: "Theipirai" }
  ];

  const TAMIL_MONTHS = [
    { id: 0, en: "Chithirai", ta: "சித்திரை", sign: "Mesha", startDeg: 0 },
    { id: 1, en: "Vaikasi", ta: "வைகாசி", sign: "Rishabha", startDeg: 30 },
    { id: 2, en: "Aani", ta: "ஆணி", sign: "Mithuna", startDeg: 60 },
    { id: 3, en: "Aadi", ta: "ஆடி", sign: "Kataka", startDeg: 90 },
    { id: 4, en: "Aavani", ta: "ஆவணி", sign: "Simha", startDeg: 120 },
    { id: 5, en: "Purattasi", ta: "புரட்டாசி", sign: "Kanya", startDeg: 150 },
    { id: 6, en: "Aippasi", ta: "ஐப்பசி", sign: "Tula", startDeg: 180 },
    { id: 7, en: "Karthigai", ta: "கார்த்திகை", sign: "Vrischika", startDeg: 210 },
    { id: 8, en: "Margazhi", ta: "மார்கழி", sign: "Dhanus", startDeg: 240 },
    { id: 9, en: "Thai", ta: "தை", sign: "Makara", startDeg: 270 },
    { id: 10, en: "Maasi", ta: "மாசி", sign: "Kumbha", startDeg: 300 },
    { id: 11, en: "Panguni", ta: "பங்குனி", sign: "Meena", startDeg: 330 }
  ];

  const YOGAMS = [
    "Vishkambha (விஷ்கம்பம்)", "Priti (ப்ரீதி)", "Ayushman (ஆயுஷ்மான்)", "Saubhagya (சௌபாக்யம்)",
    "Shobhana (சோபனம்)", "Atiganda (அதிகண்டம்)", "Sukarma (சுகர்மம்)", "Dhriti (திருதி)",
    "Shula (சூலம்)", "Ganda (கண்டம்)", "Vriddhi (விருத்தி)", "Dhruva (துருவம்)",
    "Vyaghata (வியாகாதம்)", "Harshana (ஹர்ஷணம்)", "Vajra (வஜ்ரம்)", "Siddhi (சித்தி)",
    "Vyatipata (வியதிபாதம்)", "Variyan (வரியான்)", "Parigha (பரிகம்)", "Shiva (சிவம்)",
    "Siddha (சித்தம்)", "Sadhya (சாத்தியம்)", "Shubha (சுபம்)", "Shukla (சுப்பிரம்)",
    "Brahma (பிராமியம்)", "Indra (ஐந்திரம்)", "Vaidhriti (வைதிருதி)"
  ];

  const KARANAMS = [
    "Bava (பவ)", "Balava (பாலவ)", "Kaulava (கௌலவ)", "Taitila (தைதுலை)",
    "Gara (கரசை)", "Vanija (வனசை)", "Vishti (பத்திரை)", "Shakuni (சகுனி)",
    "Chatushpada (சதுஷ்பாதம்)", "Naga (நாகவம்)", "Kintughna (கிம்துக்கினம்)"
  ];

  const RASIS = [
    { id: 0, en: "Mesham (Aries)", ta: "மேஷம்" },
    { id: 1, en: "Rishabham (Taurus)", ta: "ரிஷபம்" },
    { id: 2, en: "Mithunam (Gemini)", ta: "மிதுனம்" },
    { id: 3, en: "Kadagam (Cancer)", ta: "கடகம்" },
    { id: 4, en: "Simmam (Leo)", ta: "சிம்மம்" },
    { id: 5, en: "Kanni (Virgo)", ta: "கன்னி" },
    { id: 6, en: "Thulam (Libra)", ta: "துலாம்" },
    { id: 7, en: "Viruchigam (Scorpio)", ta: "விருச்சிகம்" },
    { id: 8, en: "Dhanusu (Sagittarius)", ta: "தனுசு" },
    { id: 9, en: "Magaram (Capricorn)", ta: "மகரம்" },
    { id: 10, en: "Kumbam (Aquarius)", ta: "கும்பம்" },
    { id: 11, en: "Meenam (Pisces)", ta: "மீனம்" }
  ];

  const TAMIL_YEARS = [
    "பிரபவ (Prabhava)", "விபவ (Vibhava)", "சுக்ல (Shukla)", "பிரமோதூத (Pramodoota)", "பிரஜோற்பத்தி (Prajotpatti)",
    "ஆங்கீரச (Aangirasa)", "ஸ்ரீமுக (Srimukha)", "பவ (Bhava)", "யுவ (Yuva)", "தாது (Dhaatu)",
    "ஈஸ்வர (Eswara)", "வெகுதானிய (Vehudhaanya)", "பிரமாதி (Pramathi)", "விக்ரம (Vikrama)", "விஷு (Vishu)",
    "சித்திரபானு (Chitrabanu)", "சுபானு (Subhanu)", "தாரண (Dharana)", "பார்த்திப (Parthiba)", "விய (Viya)",
    "சர்வசித்து (Sarvajithu)", "சர்வ his (Sarvadhari)", "விரோதி (Virodhi)", "விக்ருதி (Vikruthi)", "கர (Kara)",
    "நந்தன (Nandhana)", "விஜய (Vijaya)", "ஜய (Jaya)", "மன்மத (Manmatha)", "துன்முகி (Dhunmuki)",
    "ஹேவிளம்பி (Hevilambi)", "விளம்பி (Vilambi)", "விகாரி (Vikari)", "சார்வரி (Sarvari)", "பிலவ (Plava)",
    "சுபகிருது (Subhakritu)", "சோபகிருது (Sobhakritu)", "குரோதி (Krodhi)", "விசுவாசுவ (Viswavasu)", "பராபவ (Parabhava)",
    "பிலவங்க (Plavanga)", "கீலக (Keelaka)", "சௌமிய (Saumya)", "சாதாரண (Sadharana)", "விரோதிகிருது (Virodhikritu)",
    "பரிதாபி (Paridhaabi)", "பிரமாதீச (Pramadheesa)", "ஆனந்த (Aananda)", "ராட்சச (Rakshasa)", "நள (Nala)",
    "பிங்கள (Pingala)", "காளயுக்தி (Kalayukthi)", "சித்தார்த்தி (Siddharthi)", "ரௌத்திரி (Raudhri)", "துன்மதி (Dhunmathi)",
    "துந்துபி (Dhundhubhi)", "ருத்ரோத்காரி (Rudhrodhkari)", "ரக்தாட்சி (Raktakshi)", "குரோதன (Krodhana)", "அட்சய (Akshaya)"
  ];

  const DEFAULT_CITIES = [
    { id: "chennai", name: "Chennai, India", lat: 13.0827, lng: 80.2707, tz: 5.5, currency: "INR", symbol: "₹" },
    { id: "madurai", name: "Madurai, India", lat: 9.9252, lng: 78.1198, tz: 5.5, currency: "INR", symbol: "₹" },
    { id: "coimbatore", name: "Coimbatore, India", lat: 11.0168, lng: 76.9558, tz: 5.5, currency: "INR", symbol: "₹" },
    { id: "bangalore", name: "Bengaluru, India", lat: 12.9716, lng: 77.5946, tz: 5.5, currency: "INR", symbol: "₹" },
    { id: "singapore", name: "Singapore", lat: 1.3521, lng: 103.8198, tz: 8.0, currency: "SGD", symbol: "S$" },
    { id: "kualalumpur", name: "Kuala Lumpur, Malaysia", lat: 3.1390, lng: 101.6869, tz: 8.0, currency: "MYR", symbol: "RM" },
    { id: "colombo", name: "Colombo, Sri Lanka", lat: 6.9271, lng: 79.8612, tz: 5.5, currency: "LKR", symbol: "Rs" },
    { id: "jaffna", name: "Jaffna, Sri Lanka", lat: 9.6615, lng: 80.0255, tz: 5.5, currency: "LKR", symbol: "Rs" },
    { id: "london", name: "London, UK", lat: 51.5074, lng: -0.1278, tz: 1.0, currency: "GBP", symbol: "£" },
    { id: "sanjose", name: "San Jose / Bay Area, USA", lat: 37.3382, lng: -121.8863, tz: -7.0, currency: "USD", symbol: "$" },
    { id: "newyork", name: "New York, USA", lat: 40.7128, lng: -74.0060, tz: -4.0, currency: "USD", symbol: "$" },
    { id: "toronto", name: "Toronto, Canada", lat: 43.6532, lng: -79.3832, tz: -4.0, currency: "CAD", symbol: "C$" },
    { id: "dubai", name: "Dubai, UAE", lat: 25.2048, lng: 55.2708, tz: 4.0, currency: "AED", symbol: "AED" },
    { id: "sydney", name: "Sydney, Australia", lat: -33.8688, lng: 151.2093, tz: 10.0, currency: "AUD", symbol: "A$" }
  ];

  function getJulianDate(year, month, day, hour = 0) {
    let y = year;
    let m = month;
    if (m <= 2) {
      y -= 1;
      m += 12;
    }
    const A = Math.floor(y / 100);
    const B = 2 - A + Math.floor(A / 4);
    const dayFraction = hour / 24.0;
    return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + day + dayFraction + B - 1524.5;
  }

  function getLahiriAyanamsa(jd) {
    const T = (jd - 2451545.0) / 36525;
    return 23.8566 + 1.39697 * T + 0.000309 * T * T;
  }

  function getSunLongitude(jd) {
    const T = (jd - 2451545.0) / 36525;
    const L0 = (280.4665 + 36000.7698 * T) % 360;
    const M = (357.5291 + 35999.0503 * T) * DEG_TO_RAD;
    const C = (1.9146 - 0.004817 * T) * Math.sin(M) + (0.019993 - 0.000101 * T) * Math.sin(2 * M) + 0.000289 * Math.sin(3 * M);
    let trueLong = (L0 + C) % 360;
    if (trueLong < 0) trueLong += 360;
    return trueLong;
  }

  function getMoonLongitude(jd) {
    const T = (jd - 2451545.0) / 36525;
    const L_moon = (218.3165 + 481267.8813 * T) % 360;
    const D = (297.8502 + 445267.1114 * T) * DEG_TO_RAD;
    const M_sun = (357.5291 + 35999.0503 * T) * DEG_TO_RAD;
    const M_moon = (134.9634 + 477198.8676 * T) * DEG_TO_RAD;
    const F = (93.2721 + 483202.0175 * T) * DEG_TO_RAD;

    const dL = 6.289 * Math.sin(M_moon) -
      1.274 * Math.sin(M_moon - 2 * D) +
      0.658 * Math.sin(2 * D) -
      0.214 * Math.sin(2 * M_moon) -
      0.186 * Math.sin(M_sun) -
      0.114 * Math.sin(2 * F) +
      0.059 * Math.sin(2 * M_moon - 2 * D) +
      0.057 * Math.sin(M_moon - 2 * D + M_sun);

    let trueLong = (L_moon + dL) % 360;
    if (trueLong < 0) trueLong += 360;
    return trueLong;
  }

  function calculateSunriseSunset(year, month, day, lat, lng, tz) {
    const zenith = 90.8333; // 90 deg 50 min
    const N1 = Math.floor(275 * month / 9);
    const N2 = Math.floor((month + 9) / 12);
    const N3 = (1 + Math.floor((year - 4 * Math.floor(year / 4) + 2) / 3));
    const N = N1 - (N2 * N3) + day - 30;

    function calcTime(isSunrise) {
      const lngHour = lng / 15.0;
      const t = isSunrise ? N + ((6.0 - lngHour) / 24.0) : N + ((18.0 - lngHour) / 24.0);
      const M = (0.9856 * t) - 3.289;
      const M_rad = M * DEG_TO_RAD;
      let L = M + (1.916 * Math.sin(M_rad)) + (0.020 * Math.sin(2 * M_rad)) + 282.634;
      L = (L + 360) % 360;
      const L_rad = L * DEG_TO_RAD;
      let RA = RAD_TO_DEG * Math.atan(0.91764 * Math.tan(L_rad));
      RA = (RA + 360) % 360;
      const Lquadrant = Math.floor(L / 90) * 90;
      const RAquadrant = Math.floor(RA / 90) * 90;
      RA = RA + (Lquadrant - RAquadrant);
      RA = RA / 15.0;

      const sinDec = 0.39782 * Math.sin(L_rad);
      const cosDec = Math.cos(Math.asin(sinDec));
      const cosH = (Math.cos(zenith * DEG_TO_RAD) - (sinDec * Math.sin(lat * DEG_TO_RAD))) / (cosDec * Math.cos(lat * DEG_TO_RAD));

      if (cosH > 1) return null; // Polar night
      if (cosH < -1) return null; // Midnight sun

      let H = isSunrise ? (360 - RAD_TO_DEG * Math.acos(cosH)) : (RAD_TO_DEG * Math.acos(cosH));
      H = H / 15.0;
      const T = H + RA - (0.06571 * t) - 6.622;
      let UT = (T - lngHour + 24) % 24;
      let localTime = (UT + tz + 24) % 24;
      return localTime;
    }

    const riseHours = calcTime(true) || 6.0;
    const setHours = calcTime(false) || 18.0;

    return {
      sunriseHours: riseHours,
      sunsetHours: setHours,
      sunriseFormatted: formatTime(riseHours),
      sunsetFormatted: formatTime(setHours),
      dayLengthHours: (setHours >= riseHours) ? (setHours - riseHours) : (setHours + 24 - riseHours)
    };
  }

  function formatTime(decimalHours) {
    let hrs = Math.floor(decimalHours);
    let mins = Math.round((decimalHours - hrs) * 60);
    if (mins === 60) {
      hrs += 1;
      mins = 0;
    }
    const ampm = hrs >= 12 ? "PM" : "AM";
    const displayHrs = hrs % 12 === 0 ? 12 : hrs % 12;
    const padMins = mins < 10 ? "0" + mins : mins;
    const padHrs = displayHrs < 10 ? "0" + displayHrs : displayHrs;
    return `${padHrs}:${padMins} ${ampm}`;
  }

  function formatTimeRange(startH, endH) {
    return `${formatTime(startH)} - ${formatTime(endH)}`;
  }

  function calculateDynamicTimings(dayOfWeek, sunriseH, sunsetH) {
    const dayDuration = (sunsetH >= sunriseH) ? (sunsetH - sunriseH) : (sunsetH + 24 - sunriseH);
    const segment = dayDuration / 8.0;

    // Rahu Kalam (0-indexed segments from sunrise): Sun=7, Mon=1, Tue=6, Wed=4, Thu=5, Fri=3, Sat=2
    const rahuSegments = [7, 1, 6, 4, 5, 3, 2];
    // Yamagandam: Sun=4, Mon=3, Tue=2, Wed=1, Thu=0, Fri=6, Sat=5
    const yamaSegments = [4, 3, 2, 1, 0, 6, 5];
    // Kuligai: Sun=6, Mon=5, Tue=4, Wed=3, Thu=2, Fri=1, Sat=0
    const kuliSegments = [6, 5, 4, 3, 2, 1, 0];

    const rIdx = rahuSegments[dayOfWeek];
    const yIdx = yamaSegments[dayOfWeek];
    const kIdx = kuliSegments[dayOfWeek];

    const rahuStart = (sunriseH + rIdx * segment) % 24;
    const rahuEnd = (sunriseH + (rIdx + 1) * segment) % 24;

    const yamaStart = (sunriseH + yIdx * segment) % 24;
    const yamaEnd = (sunriseH + (yIdx + 1) * segment) % 24;

    const kuliStart = (sunriseH + kIdx * segment) % 24;
    const kuliEnd = (sunriseH + (kIdx + 1) * segment) % 24;

    // Traditional Nalla Neram (Aligned to solar hours)
    let nallaMorningStart = 0, nallaMorningEnd = 0;
    let nallaEveningStart = 0, nallaEveningEnd = 0;

    switch (dayOfWeek) {
      case 0: // Sunday
        nallaMorningStart = sunriseH + 1.5; nallaMorningEnd = sunriseH + 2.5;
        nallaEveningStart = sunriseH + 9.5; nallaEveningEnd = sunriseH + 10.5;
        break;
      case 1: // Monday
        nallaMorningStart = sunriseH + 0.5; nallaMorningEnd = sunriseH + 1.5;
        nallaEveningStart = sunriseH + 10.5; nallaEveningEnd = sunriseH + 11.5;
        break;
      case 2: // Tuesday
        nallaMorningStart = sunriseH + 1.5; nallaMorningEnd = sunriseH + 2.5;
        nallaEveningStart = sunriseH + 10.5; nallaEveningEnd = sunriseH + 11.5;
        break;
      case 3: // Wednesday
        nallaMorningStart = sunriseH + 3.0; nallaMorningEnd = sunriseH + 4.0;
        nallaEveningStart = sunriseH + 10.5; nallaEveningEnd = sunriseH + 11.5;
        break;
      case 4: // Thursday
        nallaMorningStart = sunriseH + 3.0; nallaMorningEnd = sunriseH + 4.0;
        nallaEveningStart = sunriseH + 10.5; nallaEveningEnd = sunriseH + 11.5;
        break;
      case 5: // Friday
        nallaMorningStart = sunriseH + 3.0; nallaMorningEnd = sunriseH + 4.0;
        nallaEveningStart = sunriseH + 10.5; nallaEveningEnd = sunriseH + 11.5;
        break;
      case 6: // Saturday
        nallaMorningStart = sunriseH + 1.5; nallaMorningEnd = sunriseH + 2.5;
        nallaEveningStart = sunriseH + 10.5; nallaEveningEnd = sunriseH + 11.5;
        break;
    }

    return {
      rahuKalam: formatTimeRange(rahuStart, rahuEnd),
      yamagandam: formatTimeRange(yamaStart, yamaEnd),
      kuligai: formatTimeRange(kuliStart, kuliEnd),
      nallaNeramMorning: formatTimeRange(nallaMorningStart % 24, nallaMorningEnd % 24),
      nallaNeramEvening: formatTimeRange(nallaEveningStart % 24, nallaEveningEnd % 24)
    };
  }

  function calculateGowriPanchangam(dayOfWeek, sunriseH, sunsetH) {
    const GOWRI_NAMES = [
      { id: "amirtham", en: "Amirtham (Auspicious)", ta: "அமிர்தம்", good: true },
      { id: "sugam", en: "Sugam / Nallaneram (Good)", ta: "சுகம் (நல்ல நேரம்)", good: true },
      { id: "labam", en: "Labam (Profitable)", ta: "லாபம்", good: true },
      { id: "dhanam", en: "Dhanam (Wealth)", ta: "தனம்", good: true },
      { id: "uthi", en: "Uthi (Neutral)", ta: "உத்தி", good: false },
      { id: "soram", en: "Soram (Loss - Inauspicious)", ta: "சோரம்", good: false },
      { id: "rogam", en: "Rogam (Illness - Inauspicious)", ta: "ரோகம்", good: false },
      { id: "visham", en: "Visham (Poison - Inauspicious)", ta: "விஷம்", good: false }
    ];

    const DAY_PATTERNS = [
      [4, 0, 6, 2, 3, 7, 5, 1], // Sun
      [5, 0, 7, 6, 4, 3, 1, 2], // Mon
      [6, 2, 3, 7, 5, 1, 4, 0], // Tue
      [1, 2, 4, 0, 6, 2, 3, 7], // Wed
      [2, 3, 7, 5, 1, 4, 0, 6], // Thu
      [0, 6, 2, 3, 7, 5, 1, 4], // Fri
      [7, 5, 1, 4, 0, 6, 2, 3]  // Sat
    ];

    const dayDuration = (sunsetH >= sunriseH) ? (sunsetH - sunriseH) : (sunsetH + 24 - sunriseH);
    const seg = dayDuration / 8.0;
    const pattern = DAY_PATTERNS[dayOfWeek];

    const segments = [];
    for (let i = 0; i < 8; i++) {
      const sStart = (sunriseH + i * seg) % 24;
      const sEnd = (sunriseH + (i + 1) * seg) % 24;
      const gowriObj = GOWRI_NAMES[pattern[i]];
      segments.push({
        timeRange: formatTimeRange(sStart, sEnd),
        gowri: gowriObj.en,
        gowriTa: gowriObj.ta,
        isGood: gowriObj.good
      });
    }
    return segments;
  }

  function getSoolamAndParigaram(dayOfWeek) {
    const SOOLAM_DATA = [
      { soolamEn: "West", soolamTa: "மேற்கு", parigaramEn: "Jaggery (Vellam)", parigaramTa: "வெல்லம்" },
      { soolamEn: "East", soolamTa: "கிழக்கு", parigaramEn: "Curd (Thayir)", parigaramTa: "தயிர்" },
      { soolamEn: "North", soolamTa: "வடக்கு", parigaramEn: "Milk (Paal)", parigaramTa: "பால்" },
      { soolamEn: "North", soolamTa: "வடக்கு", parigaramEn: "Milk (Paal)", parigaramTa: "பால்" },
      { soolamEn: "South", soolamTa: "தெற்கு", parigaramEn: "Mustard Oil / Ghee", parigaramTa: "எண்ணெய் / நெய்" },
      { soolamEn: "West", soolamTa: "மேற்கு", parigaramEn: "Jaggery (Vellam)", parigaramTa: "வெல்லம்" },
      { soolamEn: "East", soolamTa: "கிழக்கு", parigaramEn: "Curd (Thayir)", parigaramTa: "தயிர்" }
    ];
    return SOOLAM_DATA[dayOfWeek];
  }

  function getChandrashtamamRasis(moonRasiId) {
    const affectedRasiId = (moonRasiId - 7 + 12) % 12;
    return RASIS[affectedRasiId];
  }

  function calculateHorai(dayOfWeek, sunriseH) {
    const PLANETS = [
      { en: "Sun Horai (சூரியன்)", ta: "சூரிய ஹோரை", good: false },
      { en: "Venus Horai (சுக்கிரன் - Auspicious)", ta: "சுக்கிர ஹோரை (சுபம்)", good: true },
      { en: "Mercury Horai (புதன் - Auspicious)", ta: "புத ஹோரை (சுபம்)", good: true },
      { en: "Moon Horai (சந்திரன் - Auspicious)", ta: "சந்திர ஹோரை (சுபம்)", good: true },
      { en: "Saturn Horai (சனி)", ta: "சனி ஹோரை", good: false },
      { en: "Jupiter Horai (குரு - Highly Auspicious)", ta: "குரு ஹோரை (மிக சுபம்)", good: true },
      { en: "Mars Horai (செவ்வாய்)", ta: "செவ்வாய் ஹோரை", good: false }
    ];
    const DAY_LORD_START = [0, 3, 6, 2, 5, 1, 4]; // Sun, Mon, Tue, Wed, Thu, Fri, Sat
    const startPlanet = DAY_LORD_START[dayOfWeek];
    
    const horaiList = [];
    for (let h = 0; h < 12; h++) {
      const pIdx = (startPlanet + h) % 7;
      const hStart = (sunriseH + h) % 24;
      const hEnd = (sunriseH + h + 1) % 24;
      horaiList.push({
        timeRange: formatTimeRange(hStart, hEnd),
        planetEn: PLANETS[pIdx].en,
        planetTa: PLANETS[pIdx].ta,
        isGood: PLANETS[pIdx].good
      });
    }
    return horaiList;
  }

  function calculatePanchangam(date, cityObj = DEFAULT_CITIES[0]) {
    const year = date.getFullYear();
    const month = date.getMonth() + 1; // 1-12
    const day = date.getDate();
    const dayOfWeek = date.getDay(); // 0=Sun..6=Sat

    const sunTimes = calculateSunriseSunset(year, month, day, cityObj.lat, cityObj.lng, cityObj.tz);
    
    const localNoonUtc = 12.0 - cityObj.tz;
    const jd = getJulianDate(year, month, day, localNoonUtc);
    const ayanamsa = getLahiriAyanamsa(jd);

    const sunTrop = getSunLongitude(jd);
    const moonTrop = getMoonLongitude(jd);

    const sunNirayana = (sunTrop - ayanamsa + 360) % 360;
    const moonNirayana = (moonTrop - ayanamsa + 360) % 360;

    const tithiVal = ((moonNirayana - sunNirayana + 360) % 360) / 12.0;
    const tithiIndex = Math.floor(tithiVal) % 30;
    const tithi = TITHIS[tithiIndex];

    const nakshatraVal = (moonNirayana / (360.0 / 27.0)) % 27;
    const nakshatraIndex = Math.floor(nakshatraVal);
    const nakshatra = NAKSHATRAS[nakshatraIndex];
    const moonRasi = RASIS[Math.floor(moonNirayana / 30.0)];
    const sunRasi = RASIS[Math.floor(sunNirayana / 30.0)];

    const yogamVal = ((sunNirayana + moonNirayana) % 360) / (360.0 / 27.0);
    const yogamIndex = Math.floor(yogamVal) % 27;
    const yogam = YOGAMS[yogamIndex];

    const karanamVal = (((moonNirayana - sunNirayana + 360) % 360) / 6.0) % 60;
    let karanamIndex = 0;
    const kNum = Math.floor(karanamVal);
    if (kNum === 0) karanamIndex = 10;
    else if (kNum >= 57) karanamIndex = 7 + (kNum - 57);
    else karanamIndex = (kNum - 1) % 7;
    const karanam = KARANAMS[karanamIndex];

    const tamilMonthIdx = Math.floor(sunNirayana / 30.0);
    const tamilMonth = TAMIL_MONTHS[tamilMonthIdx];
    const degIntoSign = sunNirayana % 30.0;
    const tamilDate = Math.floor(degIntoSign) + 1;

    let yearCycleIdx = (year - 1987 + 60) % 60;
    if (month < 4 || (month === 4 && day < 14)) {
      yearCycleIdx = (yearCycleIdx - 1 + 60) % 60;
    }
    const tamilYearName = TAMIL_YEARS[yearCycleIdx];

    const dynamicTimes = calculateDynamicTimings(dayOfWeek, sunTimes.sunriseHours, sunTimes.sunsetHours);
    const gowriTimings = calculateGowriPanchangam(dayOfWeek, sunTimes.sunriseHours, sunTimes.sunsetHours);
    const soolamInfo = getSoolamAndParigaram(dayOfWeek);
    const horaiList = calculateHorai(dayOfWeek, sunTimes.sunriseHours);
    const chandrashtamaRasi = getChandrashtamamRasis(moonRasi.id);

    const festivalInfo = detectFestivalsAndSpecialDays(year, month, day, tithiIndex, nakshatraIndex, tamilMonthIdx, tamilDate, dayOfWeek);

    return {
      gregorian: {
        date: date,
        year,
        month,
        day,
        dayOfWeek,
        dayNameEn: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][dayOfWeek],
        dayNameTa: ["ஞாயிறு", "திங்கள்", "செவ்வாய்", "புதன்", "வியாழன்", "வெள்ளி", "சனி"][dayOfWeek],
        monthNameEn: date.toLocaleString('default', { month: 'long' }),
        formatted: `${date.toLocaleString('default', { month: 'long' })} ${day}, ${year}`
      },
      tamil: {
        yearName: tamilYearName,
        month: tamilMonth.en,
        monthTa: tamilMonth.ta,
        monthIndex: tamilMonthIdx,
        date: tamilDate,
        formattedEn: `${tamilMonth.en} ${tamilDate}, ${tamilYearName}`,
        formattedTa: `${tamilMonth.ta} ${tamilDate}, ${tamilYearName}`
      },
      astronomical: {
        sunTimes,
        sunNirayanaDeg: sunNirayana.toFixed(2),
        moonNirayanaDeg: moonNirayana.toFixed(2),
        ayanamsa: ayanamsa.toFixed(2)
      },
      panchangam: {
        tithi: {
          index: tithiIndex,
          nameEn: tithi.en,
          nameTa: tithi.ta,
          paksha: tithi.paksha,
          pakshaTa: tithi.paksha === "Valarpirai" ? "வளர்பிறை" : "தேய்பிறை"
        },
        nakshatra: {
          index: nakshatraIndex,
          nameEn: nakshatra.en,
          nameTa: nakshatra.ta,
          rasiEn: moonRasi.en,
          rasiTa: moonRasi.ta
        },
        yogam: yogam,
        karanam: karanam,
        moonRasi: moonRasi,
        sunRasi: sunRasi
      },
      timings: dynamicTimes,
      gowriPanchangam: gowriTimings,
      horai: horaiList,
      soolam: soolamInfo,
      chandrashtamam: chandrashtamaRasi,
      observances: festivalInfo,
      location: cityObj
    };
  }

  function detectFestivalsAndSpecialDays(year, month, day, tithiIdx, nakshatraIdx, tMonthIdx, tDay, dow) {
    const specialTags = [];
    let isMuhurtham = false;
    let muhurthamType = null;
    let festivalNameEn = null;
    let festivalNameTa = null;

    if (tithiIdx === 14) {
      specialTags.push({ en: "Pournami (Full Moon)", ta: "பௌர்ணமி", type: "auspicious" });
    }
    if (tithiIdx === 29) {
      specialTags.push({ en: "Amavasai (New Moon)", ta: "அமாவாசை", type: "tarpanam" });
    }
    if (tithiIdx === 10 || tithiIdx === 25) {
      specialTags.push({ en: "Ekadashi Viratham", ta: "ஏகாதசி விரதம்", type: "viratham" });
    }
    if (tithiIdx === 12 || tithiIdx === 27) {
      specialTags.push({ en: "Pradosham", ta: "பிரதோஷம்", type: "shiva" });
    }
    if (tithiIdx === 5 || tithiIdx === 20) {
      specialTags.push({ en: "Sashti Viratham", ta: "சஷ்டி விரதம்", type: "murugan" });
    }
    if (tithiIdx === 3 || tithiIdx === 18) {
      specialTags.push({ en: "Sankatahara Chaturthi", ta: "சங்கடஹர சதுர்த்தி", type: "ganesha" });
    }
    if (tithiIdx === 28) {
      specialTags.push({ en: "Matha Shivaratri", ta: "மாத சிவராத்திரி", type: "shiva" });
    }

    if (nakshatraIdx === 2) {
      specialTags.push({ en: "Karthigai Fasting", ta: "கார்த்திகை விரதம்", type: "murugan" });
    }
    if (nakshatraIdx === 21) {
      specialTags.push({ en: "Thiruvonam", ta: "திருவோணம்", type: "perumal" });
    }

    const MUHURTHAM_STARS = [3, 4, 9, 11, 12, 14, 16, 20, 21, 22, 25, 26];
    const AVOID_TITHIS = [3, 7, 8, 13, 18, 22, 23, 28, 29];
    const isAvoidMonth = (tMonthIdx === 3 || tMonthIdx === 5 || tMonthIdx === 8);

    if (!isAvoidMonth && MUHURTHAM_STARS.includes(nakshatraIdx) && !AVOID_TITHIS.includes(tithiIdx) && dow !== 2 && dow !== 6) {
      isMuhurtham = true;
      muhurthamType = (tithiIdx <= 14) ? "Valarpirai Suba Muhurtham (வளர்பிறை முகூர்த்தம்)" : "Theipirai Suba Muhurtham (தேய்பிறை முகூர்த்தம்)";
      specialTags.push({ en: "Suba Muhurtham Day", ta: "சுப முகூர்த்த நாள்", type: "muhurtham" });
    }

    if (month === 1 && day === 1) {
      festivalNameEn = "English New Year"; festivalNameTa = "ஆங்கில புத்தாண்டு";
    } else if (month === 1 && (day >= 14 && day <= 17)) {
      if (day === 14) { festivalNameEn = "Bhogi Pongal"; festivalNameTa = "போகி பண்டிகை"; }
      else if (day === 15) { festivalNameEn = "Thai Pongal (Makara Sankranti)"; festivalNameTa = "தை பொங்கல் திருநாள்"; }
      else if (day === 16) { festivalNameEn = "Mattu Pongal"; festivalNameTa = "மாட்டுப் பொங்கல்"; }
      else if (day === 17) { festivalNameEn = "Kaanum Pongal"; festivalNameTa = "காணும் பொங்கல்"; }
    } else if (month === 1 && day === 26) {
      festivalNameEn = "Republic Day"; festivalNameTa = "குடியரசு தினம்";
    } else if (month === 4 && day === 14) {
      festivalNameEn = "Tamil New Year (Puthandu)"; festivalNameTa = "தமிழ்ப் புத்தாண்டு (சித்திரை திருநாள்)";
    } else if (month === 5 && day === 1) {
      festivalNameEn = "May Day / Labour Day"; festivalNameTa = "மே தினம் (உழைப்பாளர் தினம்)";
    } else if (month === 8 && day === 15) {
      festivalNameEn = "Independence Day"; festivalNameTa = "சுதந்திர தினம்";
    } else if (month === 10 && day === 2) {
      festivalNameEn = "Gandhi Jayanti"; festivalNameTa = "காந்தி ஜெயந்தி";
    } else if (month === 12 && day === 25) {
      festivalNameEn = "Christmas"; festivalNameTa = "கிறிஸ்துமஸ் பண்டிகை";
    }

    if (tMonthIdx === 3 && tDay === 18) {
      festivalNameEn = "Aadi Perukku (18th of Aadi)"; festivalNameTa = "ஆடிப்பெருக்கு (ஆடி 18)";
    }
    if (tMonthIdx === 3 && tithiIdx === 29) {
      festivalNameEn = "Aadi Amavasai"; festivalNameTa = "ஆடி அமாவாசை";
    }
    if (tMonthIdx === 4 && nakshatraIdx === 21) {
      festivalNameEn = "Avani Avittam / Onam"; festivalNameTa = "ஆவணி அவிட்டம் / ஓணம்";
    }
    if (tMonthIdx === 5 && tithiIdx === 3) {
      festivalNameEn = "Vinayagar Chaturthi"; festivalNameTa = "விநாயகர் சதுர்த்தி";
    }
    if (tMonthIdx === 6 && tithiIdx === 28) {
      festivalNameEn = "Deepavali (Diwali)"; festivalNameTa = "தீபாவளித் திருநாள்";
    }
    if (tMonthIdx === 7 && nakshatraIdx === 2) {
      festivalNameEn = "Karthigai Deepam"; festivalNameTa = "கார்த்திகை தீபம்";
    }
    if (tMonthIdx === 8 && tithiIdx === 10) {
      festivalNameEn = "Vaikunta Ekadashi"; festivalNameTa = "வைகுண்ட ஏகாதசி";
    }
    if (tMonthIdx === 9 && nakshatraIdx === 7) {
      festivalNameEn = "Thaipusam"; festivalNameTa = "தைப்பூசத் திருநாள்";
    }
    if (tMonthIdx === 10 && tithiIdx === 28) {
      festivalNameEn = "Maha Shivaratri"; festivalNameTa = "மகா சிவராத்திரி";
    }
    if (tMonthIdx === 11 && nakshatraIdx === 11) {
      festivalNameEn = "Panguni Uthiram"; festivalNameTa = "பங்குனி உத்திரம்";
    }

    return {
      isMuhurtham,
      muhurthamType,
      specialTags,
      festivalNameEn,
      festivalNameTa,
      isGovtHoliday: (month === 1 && (day === 1 || day === 15 || day === 16 || day === 26)) ||
                     (month === 4 && day === 14) ||
                     (month === 5 && day === 1) ||
                     (month === 8 && day === 15) ||
                     (month === 10 && day === 2) ||
                     (month === 12 && day === 25)
    };
  }

  function getMonthPanchangam(year, month, cityObj = DEFAULT_CITIES[0]) {
    const daysInMonth = new Date(year, month, 0).getDate();
    const days = [];
    for (let d = 1; d <= daysInMonth; d++) {
      const dateObj = new Date(year, month - 1, d);
      days.push(calculatePanchangam(dateObj, cityObj));
    }
    return days;
  }

  return {
    calculatePanchangam,
    getMonthPanchangam,
    DEFAULT_CITIES,
    TAMIL_MONTHS,
    NAKSHATRAS,
    TITHIS,
    RASIS,
    TAMIL_YEARS
  };
})();

if (typeof module !== 'undefined') {
  module.exports = PanchangamEngine;
}
