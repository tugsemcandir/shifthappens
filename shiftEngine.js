/**
 * Shift Happens - lightweight rule-based probabilistic engine.
 * This shared demo engine intentionally avoids ML/cloud calls.
 */

export function parseTimeToMinutes(time) {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

export function formatMinutes(total) {
  const normalized = ((Math.round(total) % 1440) + 1440) % 1440;
  const hours = String(Math.floor(normalized / 60)).padStart(2, '0');
  const minutes = String(normalized % 60).padStart(2, '0');
  return `${hours}:${minutes}`;
}

export function analyzeShift({ baseline = '08:00', actual = '09:00', tolerance = 90 }) {
  const baselineMinutes = parseTimeToMinutes(baseline);
  const actualMinutes = parseTimeToMinutes(actual);
  let delta = actualMinutes - baselineMinutes;
  if (delta > 720) delta -= 1440;
  if (delta < -720) delta += 1440;

  const absDelta = Math.abs(delta);
  const insideTolerance = absDelta <= Number(tolerance);
  const confidence = Math.max(8, Math.round(100 - (absDelta / Math.max(Number(tolerance), 1)) * 38));
  const recalibrated = insideTolerance
    ? Math.round((baselineMinutes * 0.7) + (actualMinutes * 0.3))
    : baselineMinutes;

  return {
    baseline,
    actual,
    delta,
    absDelta,
    tolerance: Number(tolerance),
    status: insideTolerance ? 'SHIFT_TRIGGERED' : 'ANOMALY_DETECTED',
    label: insideTolerance ? 'Shift Triggered' : 'Anomaly Detected',
    message: insideTolerance
      ? 'Delay is inside the tolerance margin. The routine adapts without breaking the streak.'
      : 'Delay exceeds the tolerance margin. The event is treated as a real anomaly.',
    confidence,
    recalibratedBaseline: formatMinutes(recalibrated),
  };
}

export const metrics = [
  { label: 'Accuracy', value: '90%', detail: 'Rule-based statistical model' },
  { label: 'CPU Reduction', value: '93%', detail: 'Compared with heavy deep learning' },
  { label: 'Response Time', value: '12s', detail: 'Local probabilistic calculations' },
  { label: 'Cloud Dependency', value: '0%', detail: 'Edge-native processing' },
];
