/**
 * Opening hours of the brasserie, in local Brussels time.
 * Day 0 is Sunday. Closed on Mondays.
 */
const HOURS: Record<number, Array<[number, number]>> = {
  0: [[12, 15]],
  1: [],
  2: [[12, 14], [18, 22]],
  3: [[12, 14], [18, 22]],
  4: [[12, 14], [18, 22]],
  5: [[12, 14], [18, 23]],
  6: [[12, 14], [18, 23]],
};

export function isOpen(at: Date = new Date()): boolean {
  const day = at.getDay();
  const hour = at.getHours() + at.getMinutes() / 60;
  return (HOURS[day] ?? []).some(([from, to]) => hour >= from && hour < to);
}
