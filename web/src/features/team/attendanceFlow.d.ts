export type AttendanceEventType = 'clock_in' | 'break_start' | 'break_end' | 'clock_out';

export function nextAttendanceActions(last?: AttendanceEventType): AttendanceEventType[];
