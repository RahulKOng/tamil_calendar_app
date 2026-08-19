/**
 * Custom Wall Calendar Studio & Print-on-Demand Generator
 * Renders high-resolution printable calendars (A4/Poster size) with user photos,
 * custom captions, Tamil dates, and auspicious festival highlights.
 */

const CalendarMaker = (() => {
  let uploadedImage = null;

  function init() {
    const uploadInput = document.getElementById('studio-photo-upload');
    if (uploadInput) {
      uploadInput.addEventListener('change', handleImageUpload);
    }
  }

  function handleImageUpload(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function (e) {
      const img = new Image();
      img.onload = function () {
        uploadedImage = img;
        renderCalendar();
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  }

  function renderCalendar() {
    const canvas = document.getElementById('calendar-canvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;

    const yearSelect = document.getElementById('studio-year');
    const monthSelect = document.getElementById('studio-month');
    const themeSelect = document.getElementById('studio-theme');
    const captionInput = document.getElementById('studio-caption');

    const year = parseInt(yearSelect ? yearSelect.value : "2026", 10);
    const month = parseInt(monthSelect ? monthSelect.value : "8", 10); // 1-12
    const theme = themeSelect ? themeSelect.value : 'gold';
    const caption = captionInput && captionInput.value.trim() ? captionInput.value.trim() : "ஸ்ரீ லக்ஷ்மி கடாட்சம் • சுபமஸ்து";

    // Theme Color Palettes
    let primaryColor = "#B8860B"; // Gold
    let headerBg = "#2C1810";
    let accentColor = "#800020"; // Maroon
    let textColor = "#1A1A1A";
    let lightBg = "#FFFDF9";
    let borderLine = "#E6D7B9";
    let weekendColor = "#B22222";

    if (theme === 'maroon') {
      primaryColor = "#800020";
      headerBg = "#4A0E17";
      accentColor = "#D4AF37";
      lightBg = "#FFF8F8";
      borderLine = "#E8C8CE";
    } else if (theme === 'modern') {
      primaryColor = "#1E3A8A"; // Indigo
      headerBg = "#0F172A";
      accentColor = "#0284C7";
      lightBg = "#F8FAFC";
      borderLine = "#CBD5E1";
    }

    // 1. Background
    ctx.fillStyle = lightBg;
    ctx.fillRect(0, 0, width, height);

    // Outer Decorative Border
    ctx.strokeStyle = primaryColor;
    ctx.lineWidth = 12;
    ctx.strokeRect(16, 16, width - 32, height - 32);

    ctx.strokeStyle = accentColor;
    ctx.lineWidth = 2;
    ctx.strokeRect(26, 26, width - 52, height - 52);

    // 2. Photo / Banner Section (Top 35% of page)
    const photoBoxHeight = height * 0.35;
    if (uploadedImage) {
      // Draw uploaded image centered and cover-fit
      ctx.save();
      ctx.beginPath();
      ctx.rect(36, 36, width - 72, photoBoxHeight - 20);
      ctx.clip();

      const hRatio = (width - 72) / uploadedImage.width;
      const vRatio = (photoBoxHeight - 20) / uploadedImage.height;
      const ratio = Math.max(hRatio, vRatio);
      const centerShiftX = (width - 72 - uploadedImage.width * ratio) / 2 + 36;
      const centerShiftY = (photoBoxHeight - 20 - uploadedImage.height * ratio) / 2 + 36;
      
      ctx.drawImage(uploadedImage, centerShiftX, centerShiftY, uploadedImage.width * ratio, uploadedImage.height * ratio);
      ctx.restore();
    } else {
      // Default Divine Gradient Header
      const grad = ctx.createLinearGradient(0, 36, width, photoBoxHeight);
      grad.addColorStop(0, headerBg);
      grad.addColorStop(0.5, accentColor);
      grad.addColorStop(1, headerBg);
      ctx.fillStyle = grad;
      ctx.fillRect(36, 36, width - 72, photoBoxHeight - 20);

      // Center Sanskrit/Tamil Om Motif
      ctx.fillStyle = "#FFDF73";
      ctx.font = "bold 64px serif";
      ctx.textAlign = "center";
      ctx.fillText("ௐ", width / 2, photoBoxHeight / 2 - 10);

      ctx.fillStyle = "#FFFFFF";
      ctx.font = "italic 24px sans-serif";
      ctx.fillText("உங்கள் குடும்ப புகைப்படத்தை இங்கு பதிவேற்றலாம்", width / 2, photoBoxHeight / 2 + 40);
      ctx.font = "16px sans-serif";
      ctx.fillText("(Click 'Upload Photo' to customize with your family or temple photo)", width / 2, photoBoxHeight / 2 + 70);
    }

    // Photo Border
    ctx.strokeStyle = primaryColor;
    ctx.lineWidth = 4;
    ctx.strokeRect(36, 36, width - 72, photoBoxHeight - 20);

    // 3. User Caption Banner
    const captionY = photoBoxHeight + 40;
    ctx.fillStyle = headerBg;
    ctx.fillRect(40, captionY - 26, width - 80, 44);
    ctx.fillStyle = "#FFDF73";
    ctx.font = "bold 22px 'Mukta Malar', 'Noto Sans Tamil', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(caption, width / 2, captionY + 4);

    // 4. Month & Year Title
    const titleY = captionY + 60;
    const dateObj = new Date(year, month - 1, 1);
    const engMonthName = dateObj.toLocaleString('default', { month: 'long' });
    
    // Fetch month panchangam
    const monthData = PanchangamEngine.getMonthPanchangam(year, month);
    const firstDayTamil = monthData[0].tamil;
    const lastDayTamil = monthData[monthData.length - 1].tamil;

    ctx.fillStyle = primaryColor;
    ctx.font = "bold 34px sans-serif";
    ctx.fillText(`${engMonthName.toUpperCase()} ${year}`, width / 2, titleY);

    ctx.fillStyle = "#555555";
    ctx.font = "bold 18px 'Mukta Malar', 'Noto Sans Tamil', sans-serif";
    ctx.fillText(`${firstDayTamil.monthTa} - ${lastDayTamil.monthTa} • ${firstDayTamil.yearName}`, width / 2, titleY + 28);

    // 5. Calendar Grid
    const startY = titleY + 50;
    const gridWidth = width - 80;
    const gridHeight = height - startY - 100;
    const cellWidth = gridWidth / 7;
    const cellHeight = gridHeight / 6.5;

    // Day headers
    const daysEn = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
    const daysTa = ["ஞாயிறு", "திங்கள்", "செவ்வாய்", "புதன்", "வியாழன்", "வெள்ளி", "சனி"];

    ctx.fillStyle = headerBg;
    ctx.fillRect(40, startY, gridWidth, 38);

    for (let c = 0; c < 7; c++) {
      const cx = 40 + c * cellWidth;
      ctx.fillStyle = (c === 0) ? "#FF8080" : "#FFFFFF";
      ctx.font = "bold 14px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(daysEn[c], cx + cellWidth / 2, startY + 16);
      ctx.font = "12px 'Mukta Malar', sans-serif";
      ctx.fillText(daysTa[c], cx + cellWidth / 2, startY + 32);
    }

    // Days matrix
    const firstDayOfWeek = new Date(year, month - 1, 1).getDay();
    const daysInMonth = new Date(year, month, 0).getDate();

    let curCol = firstDayOfWeek;
    let curRow = 0;
    const tableTop = startY + 38;

    for (let d = 1; d <= daysInMonth; d++) {
      const pData = monthData[d - 1];
      const cellX = 40 + curCol * cellWidth;
      const cellY = tableTop + curRow * cellHeight;

      // Cell background
      ctx.fillStyle = (pData.observances.isMuhurtham) ? "#FFF5EB" : 
                      (pData.observances.isGovtHoliday || curCol === 0) ? "#FFF0F0" : "#FFFFFF";
      ctx.fillRect(cellX, cellY, cellWidth, cellHeight);

      // Cell Border
      ctx.strokeStyle = borderLine;
      ctx.lineWidth = 1;
      ctx.strokeRect(cellX, cellY, cellWidth, cellHeight);

      // Gregorian Date (Big Number)
      ctx.fillStyle = (curCol === 0 || pData.observances.isGovtHoliday) ? weekendColor : textColor;
      ctx.font = "bold 28px sans-serif";
      ctx.textAlign = "left";
      ctx.fillText(d.toString(), cellX + 10, cellY + 32);

      // Tamil Date (Top Right)
      ctx.fillStyle = "#8B4513";
      ctx.font = "bold 13px 'Mukta Malar', sans-serif";
      ctx.textAlign = "right";
      ctx.fillText(pData.tamil.date.toString(), cellX + cellWidth - 8, cellY + 22);

      // Nakshatram & Tithi (Small subtitle)
      ctx.fillStyle = "#444444";
      ctx.font = "11px 'Mukta Malar', sans-serif";
      ctx.textAlign = "left";
      ctx.fillText(pData.panchangam.nakshatra.nameTa, cellX + 10, cellY + 50);
      ctx.fillText(pData.panchangam.tithi.nameTa, cellX + 10, cellY + 66);

      // Badges: Muhurtham / Festival / Pournami / Amavasai
      if (pData.observances.isMuhurtham) {
        ctx.fillStyle = "#D97706";
        ctx.font = "bold 10px sans-serif";
        ctx.fillText("★ முகூர்த்தம்", cellX + 10, cellY + cellHeight - 8);
      } else if (pData.observances.festivalNameTa) {
        ctx.fillStyle = "#B91C1C";
        ctx.font = "bold 10px 'Mukta Malar', sans-serif";
        ctx.fillText(pData.observances.festivalNameTa.substring(0, 14), cellX + 6, cellY + cellHeight - 8);
      } else if (pData.panchangam.tithi.index === 14) {
        ctx.fillStyle = "#2563EB";
        ctx.font = "bold 10px sans-serif";
        ctx.fillText("● பௌர்ணமி", cellX + 10, cellY + cellHeight - 8);
      } else if (pData.panchangam.tithi.index === 29) {
        ctx.fillStyle = "#111827";
        ctx.font = "bold 10px sans-serif";
        ctx.fillText("● அமாவாசை", cellX + 10, cellY + cellHeight - 8);
      }

      curCol++;
      if (curCol > 6) {
        curCol = 0;
        curRow++;
      }
    }

    // 6. Footer Notes
    const footerY = height - 40;
    ctx.fillStyle = "#666666";
    ctx.font = "12px 'Mukta Malar', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("★ சுப முகூர்த்தம்  |  ● பௌர்ணமி / அமாவாசை  |  சிவப்பு: அரசு விடுமுறை  |  நன்றி: Tamil Calendar & Panchangam Pro", width / 2, footerY);
  }

  function downloadCalendarImage() {
    const canvas = document.getElementById('calendar-canvas');
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = `Tamil-Calendar-${document.getElementById('studio-year').value}-${document.getElementById('studio-month').value}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  }

  return {
    init,
    renderCalendar,
    downloadCalendarImage
  };
})();

if (typeof module !== 'undefined') {
  module.exports = CalendarMaker;
}
