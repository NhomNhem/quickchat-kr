/**
 * @typedef {'clock_in' | 'break_start' | 'break_end' | 'clock_out'} AttendanceEventType
 */

/**
 * Returns the valid next actions for the most recent attendance event.
 * The database RPC independently validates every transition.
 *
 * @param {AttendanceEventType | undefined} last
 * @returns {AttendanceEventType[]}
 */
export function nextAttendanceActions(last) {
  if (!last || last === 'clock_out') return ['clock_in'];
  if (last === 'clock_in') return ['break_start', 'clock_out'];
  if (last === 'break_start') return ['break_end'];
  return ['break_start', 'clock_out'];
}
