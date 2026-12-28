const test = require("node:test");
const assert = require("node:assert/strict");
const logic = require("../logica.js");

test("formatLocalDate formats a local Date", () => {
  assert.equal(logic.formatLocalDate(new Date(2026, 11, 27)), "2026-12-27");
  assert.equal(logic.formatLocalDate(new Date(2024, 1, 29)), "2024-02-29");
});

test("parseLocalDate accepts valid dates", () => {
  assert.deepEqual(logic.parseLocalDate("2026-12-27"), {
    year: 2026,
    month: 12,
    day: 27
  });
  assert.deepEqual(logic.parseLocalDate("2024-02-29"), {
    year: 2024,
    month: 2,
    day: 29
  });
});

test("parseLocalDate rejects malformed and impossible dates", () => {
  assert.equal(logic.parseLocalDate("2026-02-30"), null);
  assert.equal(logic.parseLocalDate("2026-13-01"), null);
  assert.equal(logic.parseLocalDate("2026-1-01"), null);
  assert.equal(logic.parseLocalDate("27/12/2026"), null);
  assert.equal(logic.parseLocalDate(null), null);
});

test("addDays works across month, year and leap day boundaries", () => {
  assert.equal(logic.addDays("2026-12-27", -77), "2026-10-11");
  assert.equal(logic.addDays("2026-12-21", -77), "2026-10-05");
  assert.equal(logic.addDays("2026-12-31", 1), "2027-01-01");
  assert.equal(logic.addDays("2024-02-28", 1), "2024-02-29");
  assert.equal(logic.addDays("2024-03-01", -1), "2024-02-29");
  assert.equal(logic.addDays("2026-12-27", 0), "2026-12-27");
});

test("startOfWeek returns Monday even on Sunday", () => {
  assert.equal(logic.startOfWeek("2026-12-27"), "2026-12-21");
  assert.equal(logic.startOfWeek("2026-12-21"), "2026-12-21");
  assert.equal(logic.startOfWeek("2027-01-03"), "2026-12-28");
  assert.equal(logic.startOfWeek("2024-02-29"), "2024-02-26");
});

test("formatDisplayDate returns dd/mm/yyyy", () => {
  assert.equal(logic.formatDisplayDate("2026-12-27"), "27/12/2026");
  assert.equal(logic.formatDisplayDate("2024-02-29"), "29/02/2024");
});

test("parseMinutes accepts positive integers and numeric strings", () => {
  assert.equal(logic.parseMinutes(30), 30);
  assert.equal(logic.parseMinutes("30"), 30);
  assert.equal(logic.parseMinutes("1"), 1);
});

test("parseMinutes rejects invalid values", () => {
  [0, -5, 12.5, "abc", "", "30 min", "0", "01", NaN, Infinity, null, undefined, "9999999999999999999999"].forEach((value) => {
    assert.equal(logic.parseMinutes(value), null);
  });
});

test("minutesLevel matches fixed thresholds", () => {
  assert.equal(logic.minutesLevel(0), 0);
  assert.equal(logic.minutesLevel(1), 1);
  assert.equal(logic.minutesLevel(29), 1);
  assert.equal(logic.minutesLevel(30), 2);
  assert.equal(logic.minutesLevel(59), 2);
  assert.equal(logic.minutesLevel(60), 3);
  assert.equal(logic.minutesLevel(500), 3);
});

test("isSessionValidForMap rejects future, invalid and malformed sessions", () => {
  const today = "2026-12-27";
  assert.equal(logic.isSessionValidForMap({ fecha: "2026-12-27", minutos: 30 }, today), true);
  assert.equal(logic.isSessionValidForMap({ fecha: "2026-12-25", minutos: "30" }, today), true);
  assert.equal(logic.isSessionValidForMap({ fecha: "2026-12-28", minutos: 30 }, today), false);
  assert.equal(logic.isSessionValidForMap({ fecha: "2026-02-30", minutos: 30 }, today), false);
  assert.equal(logic.isSessionValidForMap({ fecha: "2026-13-01", minutos: 30 }, today), false);
  assert.equal(logic.isSessionValidForMap({ fecha: "2026-12-27", minutos: 0 }, today), false);
  assert.equal(logic.isSessionValidForMap({ fecha: "2026-12-27", minutos: 12.5 }, today), false);
  assert.equal(logic.isSessionValidForMap({ fecha: "2026-12-27", minutos: "abc" }, today), false);
  assert.equal(logic.isSessionValidForMap(null, today), false);
});

test("getHeatMapWindow builds 12 Monday-to-Sunday weeks", () => {
  const cells = logic.getHeatMapWindow("2026-12-27");
  assert.equal(cells.length, 84);
  assert.equal(cells[0].date, "2026-10-05");
  assert.equal(cells[0].week, 0);
  assert.equal(cells[0].weekday, 0);
  assert.equal(cells[83].date, "2026-12-27");
  assert.equal(cells[83].week, 11);
  assert.equal(cells[83].weekday, 6);
  assert.equal(cells.filter((cell) => cell.isFuture).length, 0);
});

test("getHeatMapWindow marks only remaining days of the current week as future", () => {
  const cells = logic.getHeatMapWindow("2026-12-23");
  const futureCells = cells.filter((cell) => cell.isFuture);
  assert.equal(cells.length, 84);
  assert.deepEqual(futureCells.map((cell) => cell.date), [
    "2026-12-24",
    "2026-12-25",
    "2026-12-26",
    "2026-12-27"
  ]);
});

test("getHeatMapWindow aligns across year boundary and leap day", () => {
  const yearEnd = logic.getHeatMapWindow("2027-01-03");
  assert.equal(yearEnd[0].date, "2026-10-12");
  assert.equal(yearEnd[83].date, "2027-01-03");
  const leapYear = logic.getHeatMapWindow("2024-02-29");
  assert.equal(leapYear[0].weekday, 0);
  assert.equal(leapYear.some((cell) => cell.date === "2024-02-29"), true);
});

test("sumMinutesByDate adds valid sessions and ignores invalid ones", () => {
  const today = "2026-12-27";
  const sessions = [
    { fecha: "2026-12-25", tema: "A", minutos: 45 },
    { fecha: "2026-12-25", tema: "B", minutos: "30" },
    { fecha: "2026-12-25", tema: "C", minutos: 0 },
    { fecha: "2026-12-27", tema: "D", minutos: 60 },
    { fecha: "2026-12-28", tema: "E", minutos: 90 },
    { fecha: "2026-02-30", tema: "F", minutos: 20 },
    { fecha: "2026-10-01", tema: "G", minutos: 25 }
  ];
  assert.deepEqual(logic.sumMinutesByDate(sessions, today), {
    "2026-12-25": 75,
    "2026-12-27": 60,
    "2026-10-01": 25
  });
});

test("buildHeatMap with no sessions shows zero level until today and empty future cells", () => {
  const cells = logic.buildHeatMap([], "2026-12-23");
  assert.equal(cells.length, 84);
  assert.equal(cells[0].minutes, 0);
  assert.equal(cells[0].level, 0);
  const futureCells = cells.filter((cell) => cell.isFuture);
  assert.equal(futureCells.length, 4);
  futureCells.forEach((cell) => {
    assert.equal(cell.minutes, null);
    assert.equal(cell.level, null);
  });
});

test("buildHeatMap keeps levels stable and does not mutate sessions", () => {
  const today = "2026-12-27";
  const sessions = [
    { fecha: "2026-12-25", tema: "A", minutos: 45 },
    { fecha: "2026-12-26", tema: "B", minutos: 30 },
    { fecha: "2026-12-27", tema: "C", minutos: 60 },
    { fecha: "2026-12-27", tema: "D", minutos: "abc" }
  ];
  const snapshot = JSON.parse(JSON.stringify(sessions));
  const before = logic.buildHeatMap(sessions, today);
  const day25 = before.find((cell) => cell.date === "2026-12-25");
  const day26 = before.find((cell) => cell.date === "2026-12-26");
  const day27 = before.find((cell) => cell.date === "2026-12-27");
  assert.equal(day25.level, 2);
  assert.equal(day26.level, 2);
  assert.equal(day27.level, 3);

  sessions.push({ fecha: "2026-12-27", tema: "E", minutos: 120 });
  const after = logic.buildHeatMap(sessions, today);
  assert.equal(after.find((cell) => cell.date === "2026-12-25").level, day25.level);
  assert.equal(after.find((cell) => cell.date === "2026-12-26").level, day26.level);
  assert.equal(after.find((cell) => cell.date === "2026-12-27").minutes, 180);
  assert.deepEqual(sessions.slice(0, 4), snapshot);
});

test("existing streak and total calculations keep their rules", () => {
  const today = "2026-12-27";
  const sessions = [
    { fecha: "2026-12-25", tema: "A", minutos: 45 },
    { fecha: "2026-12-26", tema: "B", minutos: 30 },
    { fecha: "2026-12-26", tema: "C", minutos: 15 },
    { fecha: "2026-12-27", tema: "D", minutos: 45 },
    { fecha: "2026-12-30", tema: "E", minutos: 999 }
  ];
  assert.equal(logic.calculateStreak(sessions, today), 3);
  assert.equal(logic.calculateBestStreak(sessions, today), 3);
  assert.equal(logic.calculateWeekMinutes(sessions, today), 135);
  assert.equal(logic.calculateMonthDays(sessions, today), 3);
  assert.equal(logic.calculateStreak([], today), 0);
  assert.equal(logic.calculateWeekMinutes([], today), 0);
});
