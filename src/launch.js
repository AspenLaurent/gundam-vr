/**
 * launch.js
 * Drives the RX-78-2 ignition sequence:
 * — Cascading HUD log lines
 * — Gauge ramp-up
 * — Screen flash on ignition
 * — Notifies caller when launch is complete
 */

const SEQUENCE = [
  { text: '◈ INITIATING LAUNCH SEQUENCE', cls: '',             reactor: 10,  thrust: 0,   vel: 0,  heat: 15 },
  { text: 'REACTOR CORE — CHARGING',       cls: '',             reactor: 35,  thrust: 15,  vel: 0,  heat: 22 },
  { text: 'MAIN THRUSTER — PRIMED',        cls: '',             reactor: 60,  thrust: 55,  vel: 5,  heat: 35 },
  { text: 'MINOVSKY FIELD — NOMINAL',      cls: '',             reactor: 80,  thrust: 90,  vel: 20, heat: 52 },
  { text: '⚡ G-LIMITER ENGAGED',           cls: 'seq-line--amber', reactor: 92,  thrust: 120, vel: 50, heat: 68 },
  { text: '✓ ALL SYSTEMS GREEN',           cls: 'seq-line--green', reactor: 100, thrust: 154, vel: 80, heat: 82 },
  { text: '🚀  L A U N C H',              cls: 'seq-line--launch', reactor: 100, thrust: 154, vel: 95, heat: 95 },
];

const STEP_INTERVAL_MS = 500;

export class LaunchSequence {
  /**
   * @param {object} opts
   * @param {Function} opts.onLaunch  - called when the final step fires
   * @param {Function} opts.onStep    - called each step with gauge values
   */
  constructor({ onLaunch, onStep } = {}) {
    this._onLaunch = onLaunch;
    this._onStep   = onStep;
    this._logEl    = document.getElementById('seq-log');
  }

  start() {
    SEQUENCE.forEach((step, i) => {
      setTimeout(() => this._runStep(step, i === SEQUENCE.length - 1), i * STEP_INTERVAL_MS);
    });
  }

  _runStep(step, isFinal) {
    // Append line to log
    const line = document.createElement('div');
    line.className = `seq-line ${step.cls}`.trim();
    line.textContent = step.text;
    this._logEl.appendChild(line);

    // Trigger CSS transition on next frame
    requestAnimationFrame(() =>
      requestAnimationFrame(() => line.classList.add('visible'))
    );

    // Update gauges
    this._onStep?.({
      reactor: step.reactor,
      thrust:  step.thrust,
      vel:     step.vel,
      heat:    step.heat,
    });

    if (isFinal) {
      this._doFlash();
      setTimeout(() => {
        // Fade out the log
        this._logEl.style.opacity = '0';
        this._onLaunch?.();
      }, 1200);
    }
  }

  _doFlash() {
    const flash = document.getElementById('flash');
    if (!flash) return;
    flash.style.transition = 'opacity 0.05s';
    flash.style.opacity    = '0.9';
    setTimeout(() => {
      flash.style.transition = 'opacity 0.6s ease';
      flash.style.opacity    = '0';
    }, 80);
  }
}
