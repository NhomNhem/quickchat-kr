import assert from 'node:assert/strict';
import test from 'node:test';
import { nextAttendanceActions } from '../src/features/team/attendanceFlow.js';

test('an employee can only start a shift when there is no open shift', () => {
  assert.deepEqual(nextAttendanceActions(undefined), ['clock_in']);
  assert.deepEqual(nextAttendanceActions('clock_out'), ['clock_in']);
});

test('during an active shift, an employee can start a break or clock out', () => {
  assert.deepEqual(nextAttendanceActions('clock_in'), ['break_start', 'clock_out']);
});

test('during a break, an employee can only resume work', () => {
  assert.deepEqual(nextAttendanceActions('break_start'), ['break_end']);
});

test('after resuming work, an employee can start another break or clock out', () => {
  assert.deepEqual(nextAttendanceActions('break_end'), ['break_start', 'clock_out']);
});
