(() => {
  const STORAGE_KEY = "inoffice-attendance-v1";
  const TARGET_KEY = "inoffice-target-v1";

  const holidaysData = window.INDIA_HOLIDAYS;
  const years = holidaysData.years;

  const els = {
    monthLabel: document.getElementById("monthLabel"),
    calendarGrid: document.getElementById("calendarGrid"),
    progressTitle: document.getElementById("progressTitle"),
    progressDetail: document.getElementById("progressDetail"),
    meter: document.getElementById("meter"),
    meterFill: document.getElementById("meterFill"),
    yearStats: document.getElementById("yearStats"),
    holidayList: document.getElementById("holidayList"),
    holidayNote: document.getElementById("holidayNote"),
    yearSelect: document.getElementById("yearSelect"),
    targetPercent: document.getElementById("targetPercent"),
    prevMonth: document.getElementById("prevMonth"),
    nextMonth: document.getElementById("nextMonth"),
    todayBtn: document.getElementById("todayBtn"),
    suggestBtn: document.getElementById("suggestBtn"),
    clearMonthBtn: document.getElementById("clearMonthBtn"),
  };

  const today = new Date();
  const initialYear = years.includes(today.getFullYear())
    ? today.getFullYear()
    : years[0];

  const state = {
    viewYear: initialYear,
    viewMonth: years.includes(today.getFullYear()) ? today.getMonth() : 0,
    holidayYear: initialYear,
    attendance: loadAttendance(),
    targetPercent: loadTarget(),
    suggested: new Set(),
  };

  els.targetPercent.value = String(state.targetPercent);

  years.forEach((year) => {
    const opt = document.createElement("option");
    opt.value = year;
    opt.textContent = year;
    els.yearSelect.appendChild(opt);
  });
  els.yearSelect.value = String(state.holidayYear);
  els.holidayNote.textContent = holidaysData.meta.sourceNote;

  function loadAttendance() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    } catch {
      return {};
    }
  }

  function saveAttendance() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.attendance));
  }

  function loadTarget() {
    const raw = Number(localStorage.getItem(TARGET_KEY) || 40);
    return [30, 40, 50, 60].includes(raw) ? raw : 40;
  }

  function saveTarget() {
    localStorage.setItem(TARGET_KEY, String(state.targetPercent));
  }

  function pad(n) {
    return String(n).padStart(2, "0");
  }

  function toKey(date) {
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  }

  function parseKey(key) {
    const [y, m, d] = key.split("-").map(Number);
    return new Date(y, m - 1, d);
  }

  function holidayMap(year) {
    const map = new Map();
    (holidaysData.byYear[year] || []).forEach((h) => {
      const existing = map.get(h.date) || [];
      existing.push(h);
      map.set(h.date, existing);
    });
    return map;
  }

  function isWeekend(date) {
    const day = date.getDay();
    return day === 0 || day === 6;
  }

  function monthDays(year, month) {
    const first = new Date(year, month, 1);
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const mondayIndex = (first.getDay() + 6) % 7; // Mon=0
    const cells = [];

    for (let i = 0; i < mondayIndex; i += 1) {
      const d = new Date(year, month, -mondayIndex + i + 1);
      cells.push({ date: d, outside: true });
    }
    for (let day = 1; day <= daysInMonth; day += 1) {
      cells.push({ date: new Date(year, month, day), outside: false });
    }
    while (cells.length % 7 !== 0) {
      const last = cells[cells.length - 1].date;
      cells.push({
        date: new Date(last.getFullYear(), last.getMonth(), last.getDate() + 1),
        outside: true,
      });
    }
    return cells;
  }

  function workingDaysInRange(year, monthStart, monthEndExclusive) {
    const holidays = holidayMap(year);
    const days = [];
    for (let m = monthStart; m < monthEndExclusive; m += 1) {
      const count = new Date(year, m + 1, 0).getDate();
      for (let d = 1; d <= count; d += 1) {
        const date = new Date(year, m, d);
        const key = toKey(date);
        if (!isWeekend(date) && !holidays.has(key)) {
          days.push(key);
        }
      }
    }
    return days;
  }

  function attendanceStats(keys) {
    const attended = keys.filter((k) => state.attendance[k]).length;
    const targetCount = Math.ceil((keys.length * state.targetPercent) / 100);
    const percent = keys.length ? Math.round((attended / keys.length) * 100) : 0;
    return { total: keys.length, attended, targetCount, percent };
  }

  function renderCalendar() {
    const { viewYear, viewMonth } = state;
    const holidays = holidayMap(viewYear);
    const label = new Date(viewYear, viewMonth, 1).toLocaleString("en-IN", {
      month: "long",
      year: "numeric",
    });
    els.monthLabel.textContent = label;
    els.calendarGrid.innerHTML = "";

    const monthKeys = workingDaysInRange(viewYear, viewMonth, viewMonth + 1);
    const stats = attendanceStats(monthKeys);
    const remaining = Math.max(0, stats.targetCount - stats.attended);

    els.progressTitle.textContent = `${state.targetPercent}% month target`;
    els.progressDetail.textContent = `${stats.attended} of ${stats.targetCount} needed · ${stats.attended}/${stats.total} working days (${stats.percent}%) · ${remaining} left`;
    const meterPct = stats.targetCount
      ? Math.min(100, Math.round((stats.attended / stats.targetCount) * 100))
      : 0;
    els.meterFill.style.width = `${meterPct}%`;
    els.meter.setAttribute("aria-valuenow", String(meterPct));

    monthDays(viewYear, viewMonth).forEach(({ date, outside }) => {
      const key = toKey(date);
      const holidayItems = holidays.get(key);
      const weekend = isWeekend(date);
      const workday = !outside && !weekend && !holidayItems;
      const inOffice = Boolean(state.attendance[key]);
      const suggested = state.suggested.has(key);
      const isToday = toKey(today) === key;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "day-cell";
      btn.dataset.date = key;
      if (outside) btn.classList.add("outside");
      if (weekend) btn.classList.add("weekend");
      if (holidayItems) btn.classList.add("holiday");
      if (workday) btn.classList.add("workday");
      if (inOffice) btn.classList.add("inoffice");
      if (suggested) btn.classList.add("suggested");
      if (isToday) btn.classList.add("today");

      const mark = holidayItems
        ? holidayItems.map((h) => h.name).join(" · ")
        : inOffice
          ? "In office"
          : suggested
            ? "Suggested"
            : weekend
              ? "Weekend"
              : "";

      btn.innerHTML = `<span class="day-num">${date.getDate()}</span>${
        mark ? `<span class="day-mark">${mark}</span>` : ""
      }`;

      if (workday) {
        btn.setAttribute("aria-pressed", inOffice ? "true" : "false");
        btn.title = inOffice ? "Mark as remote / leave" : "Mark as in office";
        btn.addEventListener("click", () => toggleDay(key));
      } else if (holidayItems) {
        btn.title = holidayItems.map((h) => h.name).join(", ");
        btn.disabled = true;
      } else {
        btn.disabled = true;
      }

      els.calendarGrid.appendChild(btn);
    });
  }

  function renderYearStats() {
    const year = state.viewYear;
    const yearKeys = workingDaysInRange(year, 0, 12);
    const yearStats = attendanceStats(yearKeys);

    const quarters = [0, 1, 2, 3].map((q) => {
      const keys = workingDaysInRange(year, q * 3, q * 3 + 3);
      return { label: `Q${q + 1}`, ...attendanceStats(keys) };
    });

    els.yearStats.innerHTML = `
      <div class="stat-card">
        <strong>${yearStats.attended}/${yearStats.targetCount}</strong>
        <span>${year} in-office vs ${state.targetPercent}% target (${yearStats.percent}% of ${yearStats.total} working days)</span>
      </div>
      ${quarters
        .map(
          (q) => `
        <div class="stat-card">
          <strong>${q.attended}/${q.targetCount}</strong>
          <span>${q.label} · ${q.percent}% of ${q.total} working days</span>
        </div>`
        )
        .join("")}
    `;
  }

  function renderHolidays() {
    const year = Number(els.yearSelect.value);
    state.holidayYear = year;
    const list = [...(holidaysData.byYear[year] || [])].sort((a, b) =>
      a.date.localeCompare(b.date)
    );
    els.holidayList.innerHTML = list
      .map((h) => {
        const d = parseKey(h.date);
        const label = d.toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
        });
        const badge =
          h.type === "national"
            ? "National"
            : h.source === "predicted" || h.source === "calculated"
              ? "Projected"
              : "Gazetted";
        return `<li>
          <time datetime="${h.date}">${label}</time>
          <span>${h.name}</span>
          <span class="badge">${badge}</span>
        </li>`;
      })
      .join("");
  }

  function toggleDay(key) {
    if (state.attendance[key]) {
      delete state.attendance[key];
    } else {
      state.attendance[key] = true;
    }
    state.suggested.delete(key);
    saveAttendance();
    renderAll();
  }

  function suggestDays() {
    const { viewYear, viewMonth } = state;
    const keys = workingDaysInRange(viewYear, viewMonth, viewMonth + 1);
    const stats = attendanceStats(keys);
    const need = Math.max(0, stats.targetCount - stats.attended);
    state.suggested = new Set();

    if (need === 0) {
      renderCalendar();
      return;
    }

    // Prefer Tue–Thu, then Mon/Fri; skip past days in current month
    const preference = { 2: 0, 3: 1, 4: 2, 1: 3, 5: 4 };
    const candidates = keys
      .filter((k) => !state.attendance[k])
      .filter((k) => {
        if (viewYear === today.getFullYear() && viewMonth === today.getMonth()) {
          return k >= toKey(today);
        }
        return true;
      })
      .sort((a, b) => {
        const da = parseKey(a).getDay();
        const db = parseKey(b).getDay();
        return (preference[da] ?? 9) - (preference[db] ?? 9) || a.localeCompare(b);
      });

    candidates.slice(0, need).forEach((k) => state.suggested.add(k));
    renderCalendar();
  }

  function clearMonth() {
    const { viewYear, viewMonth } = state;
    const keys = workingDaysInRange(viewYear, viewMonth, viewMonth + 1);
    keys.forEach((k) => delete state.attendance[k]);
    state.suggested = new Set();
    saveAttendance();
    renderAll();
  }

  function shiftMonth(delta) {
    const d = new Date(state.viewYear, state.viewMonth + delta, 1);
    const minYear = years[0];
    const maxYear = years[years.length - 1];
    if (d.getFullYear() < minYear || d.getFullYear() > maxYear) return;
    state.viewYear = d.getFullYear();
    state.viewMonth = d.getMonth();
    state.suggested = new Set();
    if (state.holidayYear !== state.viewYear) {
      state.holidayYear = state.viewYear;
      els.yearSelect.value = String(state.viewYear);
      renderHolidays();
    }
    renderAll();
  }

  function goToday() {
    if (!years.includes(today.getFullYear())) {
      state.viewYear = years[0];
      state.viewMonth = 0;
    } else {
      state.viewYear = today.getFullYear();
      state.viewMonth = today.getMonth();
    }
    state.suggested = new Set();
    els.yearSelect.value = String(state.viewYear);
    renderHolidays();
    renderAll();
  }

  function renderAll() {
    renderCalendar();
    renderYearStats();
  }

  els.prevMonth.addEventListener("click", () => shiftMonth(-1));
  els.nextMonth.addEventListener("click", () => shiftMonth(1));
  els.todayBtn.addEventListener("click", goToday);
  els.suggestBtn.addEventListener("click", suggestDays);
  els.clearMonthBtn.addEventListener("click", clearMonth);
  els.yearSelect.addEventListener("change", () => {
    renderHolidays();
    const y = Number(els.yearSelect.value);
    state.viewYear = y;
    state.viewMonth = 0;
    state.suggested = new Set();
    renderAll();
  });
  els.targetPercent.addEventListener("change", () => {
    state.targetPercent = Number(els.targetPercent.value);
    saveTarget();
    state.suggested = new Set();
    renderAll();
  });

  renderHolidays();
  renderAll();
})();
