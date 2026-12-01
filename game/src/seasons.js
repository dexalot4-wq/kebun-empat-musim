// The season calendar: what the right-hand panel shows — the year's four
// seasons, where today sits in its season, and the weather ahead.
import { DAYS_PER_SEASON, SEASONS, dayInSeason, seasonIndexOfDay } from './config.js';

/** One row of the calendar: every season with its days and which are past. */
export function seasonCalendar(state) {
  return SEASONS.map((season, index) => {
    const seasonStart = index * DAYS_PER_SEASON + 1;
    const days = [];
    for (let offset = 0; offset < DAYS_PER_SEASON; offset += 1) {
      const day = seasonStart + offset;
      days.push({
        day,
        past: day < state.day,
        today: day === state.day,
        future: day > state.day,
      });
    }
    return { ...season, index, days, current: seasonIndexOfDay(state.day) === index };
  });
}

/** Days left in the current season, counting today. */
export function daysLeftInSeason(state) {
  return DAYS_PER_SEASON - dayInSeason(state.day) + 1;
}

/** The season's bonus line, naming the crops it rewards this season. */
export function seasonBonusText(seasonIndex) {
  return SEASONS[seasonIndex].bonus;
}

/** A one-line forecast: today and tomorrow, with rain called out. */
export function forecastText(state) {
  const today = state.weatherToday.label;
  const tomorrow = state.weatherTomorrow.label;
  const rainNote = state.weatherTomorrow.watersSoil ? ' — hujan menyiram semua bedengan gratis!' : '';
  return `Hari ini ${today}, besok ${tomorrow}${rainNote}`;
}
