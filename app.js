const STORAGE_KEY = "diarioDeEstudio.sesiones";
const logic = StudyDiaryLogic;

const form = document.getElementById("form");
const dateInput = document.getElementById("date");
const topicInput = document.getElementById("topic");
const minutesInput = document.getElementById("minutes");
const errorElement = document.getElementById("error");
const streakValue = document.getElementById("streak-value");
const bestStreakValue = document.getElementById("best-streak-value");
const bestStreakUnit = document.getElementById("best-streak-unit");
const weekMinutesValue = document.getElementById("week-minutes-value");
const monthDaysValue = document.getElementById("month-days-value");
const monthDaysUnit = document.getElementById("month-days-unit");
const sessionList = document.getElementById("session-list");
const emptyMessage = document.getElementById("empty-message");
const heatMap = document.getElementById("heat-map");
const mapDetail = document.getElementById("map-detail");

let sessions = loadSessions();

function today() {
  return logic.formatLocalDate(new Date());
}

function loadSessions() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return [];
    const data = JSON.parse(stored);
    return Array.isArray(data) ? data : [];
  } catch (error) {
    return [];
  }
}

function saveSessions() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
  } catch (error) {
    showError("No se pudieron guardar los datos en este navegador.");
  }
}

function showError(message) {
  errorElement.textContent = message;
}

function insertSorted(session) {
  const position = sessions.findIndex(function (existing) {
    return existing.fecha < session.fecha;
  });

  if (position === -1) {
    sessions.push(session);
  } else {
    sessions.splice(position, 0, session);
  }
}

function showMapDetail(date, minutes) {
  mapDetail.textContent = logic.formatDisplayDate(date) + ": " + minutes + " min";
}

function handleMapQuery(event) {
  const cell = event.target.closest(".map-day[data-date]");
  if (!cell || !heatMap.contains(cell)) return;
  showMapDetail(cell.dataset.date, cell.dataset.minutes);
}

function renderHeatMap(currentSessions, todayText) {
  const cells = logic.buildHeatMap(currentSessions, todayText);
  heatMap.textContent = "";
  mapDetail.textContent = "";

  for (let week = 0; week < 12; week++) {
    const column = document.createElement("div");
    column.className = "map-week";

    for (let day = 0; day < 7; day++) {
      const dayCell = cells[week * 7 + day];
      const cell = document.createElement("span");

      if (dayCell.isFuture) {
        cell.className = "map-day future-day";
        cell.setAttribute("aria-hidden", "true");
      } else {
        const displayDate = logic.formatDisplayDate(dayCell.date);
        cell.className = "map-day level-" + dayCell.level;
        cell.setAttribute("tabindex", "0");
        cell.setAttribute("role", "img");
        cell.setAttribute("aria-label", displayDate + ": " + dayCell.minutes + " min");
        cell.dataset.date = dayCell.date;
        cell.dataset.minutes = String(dayCell.minutes);
      }

      column.appendChild(cell);
    }

    heatMap.appendChild(column);
  }
}

function render() {
  const todayText = today();
  streakValue.textContent = String(logic.calculateStreak(sessions, todayText));

  const bestStreak = logic.calculateBestStreak(sessions, todayText);
  bestStreakValue.textContent = String(bestStreak);
  bestStreakUnit.textContent = bestStreak === 1 ? "día" : "días";
  weekMinutesValue.textContent = String(logic.calculateWeekMinutes(sessions, todayText));

  const monthDays = logic.calculateMonthDays(sessions, todayText);
  monthDaysValue.textContent = String(monthDays);
  monthDaysUnit.textContent = monthDays === 1 ? "día" : "días";

  renderHeatMap(sessions, todayText);

  sessionList.textContent = "";
  emptyMessage.hidden = sessions.length > 0;

  sessions.forEach(function (session) {
    const item = document.createElement("li");

    const dateSpan = document.createElement("span");
    dateSpan.className = "session-date";
    dateSpan.textContent = logic.formatDisplayDate(session.fecha);

    const topicSpan = document.createElement("span");
    topicSpan.className = "session-topic";
    topicSpan.textContent = session.tema;

    const minutesSpan = document.createElement("span");
    minutesSpan.className = "session-minutes";
    minutesSpan.textContent = session.minutos + " min";

    item.appendChild(dateSpan);
    item.appendChild(topicSpan);
    item.appendChild(minutesSpan);
    sessionList.appendChild(item);
  });
}

heatMap.addEventListener("mouseover", handleMapQuery);
heatMap.addEventListener("focusin", handleMapQuery);
heatMap.addEventListener("click", handleMapQuery);
heatMap.addEventListener("mouseleave", function () {
  mapDetail.textContent = "";
});
heatMap.addEventListener("focusout", function (event) {
  if (!heatMap.contains(event.relatedTarget)) {
    mapDetail.textContent = "";
  }
});

form.addEventListener("submit", function (event) {
  event.preventDefault();
  showError("");

  const date = dateInput.value || today();
  const topic = topicInput.value.trim();
  const minutes = Number(minutesInput.value);

  if (!topic) {
    showError("Escribe el tema de la sesión.");
    return;
  }

  if (!minutesInput.value || !Number.isFinite(minutes) || minutes <= 0) {
    showError("Escribe una cantidad de minutos mayor que 0.");
    return;
  }

  insertSorted({
    fecha: date,
    tema: topic,
    minutos: minutes
  });

  saveSessions();
  render();

  form.reset();
  dateInput.value = today();
  topicInput.focus();
});

dateInput.value = today();
render();
