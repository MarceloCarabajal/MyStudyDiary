function twoDigits(number) {
  return String(number).padStart(2, "0");
}

function formatLocalDate(date) {
  return (
    date.getFullYear() +
    "-" +
    twoDigits(date.getMonth() + 1) +
    "-" +
    twoDigits(date.getDate())
  );
}

function parseLocalDate(text) {
  if (typeof text !== "string") return null;
  const parts = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
  if (!parts) return null;

  const year = Number(parts[1]);
  const month = Number(parts[2]);
  const day = Number(parts[3]);
  const date = new Date(year, month - 1, day);

  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }

  return { year: year, month: month, day: day };
}

function formatDisplayDate(text) {
  const parts = parseLocalDate(text);
  if (!parts) return "";
  return (
    twoDigits(parts.day) +
    "/" +
    twoDigits(parts.month) +
    "/" +
    parts.year
  );
}

function addDays(text, days) {
  const parts = parseLocalDate(text);
  if (!parts) return null;
  return formatLocalDate(
    new Date(parts.year, parts.month - 1, parts.day + days)
  );
}

function startOfWeek(text) {
  const parts = parseLocalDate(text);
  if (!parts) return null;
  const date = new Date(parts.year, parts.month - 1, parts.day);
  const daysSinceMonday = (date.getDay() + 6) % 7;
  return addDays(text, -daysSinceMonday);
}

function parseMinutes(value) {
  if (typeof value === "number") {
    return Number.isSafeInteger(value) && value > 0 ? value : null;
  }
  if (typeof value === "string" && /^[1-9]\d*$/.test(value)) {
    const number = Number(value);
    return Number.isSafeInteger(number) ? number : null;
  }
  return null;
}

function isSessionValidForMap(session, today) {
  if (!session || typeof session !== "object") return false;
  if (!parseLocalDate(session.fecha)) return false;
  if (session.fecha > today) return false;
  return parseMinutes(session.minutos) !== null;
}

function minutesLevel(minutes) {
  if (minutes <= 0) return 0;
  if (minutes < 30) return 1;
  if (minutes < 60) return 2;
  return 3;
}

function getHeatMapWindow(today) {
  const currentMonday = startOfWeek(today);
  if (!currentMonday) return [];
  const start = addDays(currentMonday, -77);
  const cells = [];

  for (let week = 0; week < 12; week++) {
    for (let day = 0; day < 7; day++) {
      const date = addDays(start, week * 7 + day);
      cells.push({
        date: date,
        week: week,
        weekday: day,
        isFuture: date > today
      });
    }
  }

  return cells;
}

function sumMinutesByDate(sessions, today) {
  const totals = {};
  if (!Array.isArray(sessions)) return totals;

  for (const session of sessions) {
    if (isSessionValidForMap(session, today)) {
      const date = session.fecha;
      totals[date] = (totals[date] || 0) + parseMinutes(session.minutos);
    }
  }

  return totals;
}

function buildHeatMap(sessions, today) {
  const totals = sumMinutesByDate(sessions, today);
  return getHeatMapWindow(today).map((cell) => {
    if (cell.isFuture) {
      return { date: cell.date, week: cell.week, weekday: cell.weekday, isFuture: true, minutes: null, level: null };
    }
    const minutes = totals[cell.date] || 0;
    return { date: cell.date, week: cell.week, weekday: cell.weekday, isFuture: false, minutes: minutes, level: minutesLevel(minutes) };
  });
}

function calculateStreak(sessions, today) {
  const datesWithSessions = new Set(sessions.map((session) => session.fecha));
  let day = today;
  if (!datesWithSessions.has(day)) {
    day = addDays(day, -1);
  }
  let streak = 0;
  while (datesWithSessions.has(day)) {
    streak++;
    day = addDays(day, -1);
  }
  return streak;
}

function calculateBestStreak(sessions, today) {
  const uniqueDates = Array.from(new Set(sessions.map((session) => session.fecha)))
    .filter((date) => date <= today)
    .sort();
  let best = 0;
  let current = 0;
  let previous = null;
  uniqueDates.forEach((date) => {
    if (previous !== null && addDays(previous, 1) === date) {
      current++;
    } else {
      current = 1;
    }
    if (current > best) {
      best = current;
    }
    previous = date;
  });
  return best;
}

function calculateWeekMinutes(sessions, today) {
  const start = startOfWeek(today);
  return sessions.reduce((total, session) => {
    if (session.fecha >= start && session.fecha <= today) {
      return total + (Number(session.minutos) || 0);
    }
    return total;
  }, 0);
}

function calculateMonthDays(sessions, today) {
  const start = today.slice(0, 7) + "-01";
  const uniqueDates = new Set(
    sessions.map((session) => session.fecha)
      .filter((date) => date >= start && date <= today)
  );
  return uniqueDates.size;
}

const api = {
  formatLocalDate: formatLocalDate,
  parseLocalDate: parseLocalDate,
  formatDisplayDate: formatDisplayDate,
  addDays: addDays,
  startOfWeek: startOfWeek,
  parseMinutes: parseMinutes,
  isSessionValidForMap: isSessionValidForMap,
  minutesLevel: minutesLevel,
  getHeatMapWindow: getHeatMapWindow,
  sumMinutesByDate: sumMinutesByDate,
  buildHeatMap: buildHeatMap,
  calculateStreak: calculateStreak,
  calculateBestStreak: calculateBestStreak,
  calculateWeekMinutes: calculateWeekMinutes,
  calculateMonthDays: calculateMonthDays
};

if (typeof globalThis !== "undefined") {
  globalThis.StudyDiaryLogic = api;
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = api;
}
