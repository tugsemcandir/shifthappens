function parseTimeToMinutes(time) {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

function formatMinutes(total) {
  const normalized = ((Math.round(total) % 1440) + 1440) % 1440;
  const hours = String(Math.floor(normalized / 60)).padStart(2, '0');
  const minutes = String(normalized % 60).padStart(2, '0');
  return `${hours}:${minutes}`;
}

function analyzeShift({ baseline, actual, tolerance }) {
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
    delta,
    absDelta,
    insideTolerance,
    confidence,
    recalibratedBaseline: formatMinutes(recalibrated),
    label: insideTolerance ? 'Shift Triggered' : 'Anomaly Detected',
    title: insideTolerance ? 'Routine adapted.' : 'Routine interrupted.',
    message: insideTolerance
      ? 'The delay is inside the tolerance margin, so the event is absorbed as a probabilistic shift without breaking the user streak.'
      : 'The delay exceeds the tolerance margin, so the transparent rule-based engine marks it as a real anomaly.'
  };
}

const baselineInput = document.querySelector('#baselineTime');
const actualInput = document.querySelector('#actualTime');
const toleranceInput = document.querySelector('#tolerance');
const toleranceText = document.querySelector('#toleranceText');
const result = document.querySelector('#decisionResult');

function renderDecision() {
  const data = analyzeShift({
    baseline: baselineInput.value,
    actual: actualInput.value,
    tolerance: toleranceInput.value,
  });
  toleranceText.textContent = `${toleranceInput.value} min`;
  result.innerHTML = `
    <span class="result-badge ${data.insideTolerance ? '' : 'anomaly'}">${data.label}</span>
    <strong>${data.title}</strong>
    <p>${data.message}</p>
    <div class="result-grid">
      <span>Delay: ${data.delta >= 0 ? '+' : ''}${data.delta} min</span>
      <span>Confidence: ${data.confidence}%</span>
      <span>New baseline: ${data.recalibratedBaseline}</span>
    </div>
  `;
}

[baselineInput, actualInput, toleranceInput].forEach((input) => input.addEventListener('input', renderDecision));
renderDecision();


let deferredInstallPrompt;
const installButton = document.querySelector('#installAppButton');

if (installButton) {
  installButton.disabled = true;
  installButton.textContent = 'Install from browser menu';

  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferredInstallPrompt = event;
    installButton.disabled = false;
    installButton.textContent = 'Install App';
  });

  installButton.addEventListener('click', async () => {
    if (!deferredInstallPrompt) return;
    deferredInstallPrompt.prompt();
    await deferredInstallPrompt.userChoice;
    deferredInstallPrompt = null;
    installButton.disabled = true;
    installButton.textContent = 'Installed or ready';
  });
}

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./service-worker.js').catch(() => {});
  });
}
