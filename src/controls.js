/**
 * controls.js
 * Handles camera look: mouse drag, touch swipe, and
 * device-orientation (gyroscope) for mobile VR.
 */

const MAX_YAW   = 1.3;
const MAX_PITCH = 0.6;

export class LookControls {
  constructor(canvas) {
    this.canvas = canvas;

    this.yaw    = 0;
    this.pitch  = 0;
    this._tYaw  = 0;
    this._tPitch = 0;

    this._drag  = false;
    this._lx    = 0;
    this._ly    = 0;

    this._bindMouse();
    this._bindTouch();
    this._bindGyro();
  }

  /** Smoothly interpolate toward target look angles. Call in render loop. */
  update() {
    this.yaw   += (this._tYaw   - this.yaw)   * 0.08;
    this.pitch += (this._tPitch - this.pitch)  * 0.08;
  }

  _clamp() {
    this._tYaw   = Math.max(-MAX_YAW,   Math.min(MAX_YAW,   this._tYaw));
    this._tPitch = Math.max(-MAX_PITCH, Math.min(MAX_PITCH,  this._tPitch));
  }

  _bindMouse() {
    this.canvas.addEventListener('mousedown', (e) => {
      this._drag = true;
      this._lx = e.clientX;
      this._ly = e.clientY;
      this._hideHint();
    });

    document.addEventListener('mouseup', () => { this._drag = false; });

    document.addEventListener('mousemove', (e) => {
      if (!this._drag) return;
      this._tYaw   += (e.clientX - this._lx) * 0.003;
      this._tPitch += (e.clientY - this._ly) * 0.002;
      this._clamp();
      this._lx = e.clientX;
      this._ly = e.clientY;
    });
  }

  _bindTouch() {
    this.canvas.addEventListener('touchstart', (e) => {
      const t = e.touches[0];
      this._lx = t.clientX;
      this._ly = t.clientY;
      this._hideHint();
      e.preventDefault();
    }, { passive: false });

    this.canvas.addEventListener('touchmove', (e) => {
      const t = e.touches[0];
      this._tYaw   += (t.clientX - this._lx) * 0.004;
      this._tPitch += (t.clientY - this._ly) * 0.003;
      this._clamp();
      this._lx = t.clientX;
      this._ly = t.clientY;
      e.preventDefault();
    }, { passive: false });
  }

  _bindGyro() {
    // iOS 13+ requires explicit permission
    if (
      typeof DeviceOrientationEvent !== 'undefined' &&
      typeof DeviceOrientationEvent.requestPermission === 'function'
    ) {
      document.addEventListener('click', () => {
        DeviceOrientationEvent.requestPermission().catch(() => {});
      }, { once: true });
    }

    window.addEventListener('deviceorientation', (e) => {
      if (e.gamma == null) return;
      // gamma = left/right tilt, beta = forward/back tilt
      this._tYaw   = (e.gamma / 90) * MAX_YAW;
      this._tPitch = (((e.beta  || 0) - 50) / 90) * MAX_PITCH;
      this._clamp();
    }, { passive: true });
  }

  _hideHint() {
    const hint = document.getElementById('drag-hint');
    if (hint) hint.style.opacity = '0';
  }
}
