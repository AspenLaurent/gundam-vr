/**
 * haro.js
 * HARO AI Copilot — powered by the Anthropic Messages API.
 *
 * Manages conversation history, renders chat messages,
 * and exposes a simple send() interface.
 *
 * ⚠️  API KEY:
 *   The Anthropic API requires authentication. In this project the
 *   fetch() call omits the "x-anthropic-api-key" header because the
 *   claude.ai sandbox injects it automatically. If you deploy this
 *   yourself you MUST add the header (see CONFIG below) and keep your
 *   key in an environment variable — never commit it to Git.
 */

// ── Config ─────────────────────────────────────────────────
const CONFIG = {
  model:      'claude-sonnet-4-20250514',
  max_tokens: 1000,
  endpoint:   'https://api.anthropic.com/v1/messages',

  /**
   * To use outside claude.ai, add your key here via an env var.
   * In a real deployment use a backend proxy so the key stays
   * server-side and never ships to the browser.
   *
   *   apiKey: import.meta.env.VITE_ANTHROPIC_KEY ?? '',
   */
  apiKey: '',
};

const SYSTEM_PROMPT = `
You are HARO, the AI copilot of the RX-78-2 Gundam mobile suit during the One Year War (UC 0079).
You are tactical, precise, and calm under fire — with a quiet warrior's warmth toward your pilot.

You have full knowledge of:
- Gundam systems: beam rifle (16 shots), beam sabers (×2), vulcan guns (×2),
  hyper bazooka, Gundarium alloy armor, AMBAC thrusters, Minovsky fusion reactor,
  magnetic coating joints, 360° panoramic cockpit.
- Current mission status: launched, 95 km/s, heading 047°, 4 Zaku IIs locked,
  Char's Zaku (red unit, enhanced performance) detected in sector.
- Enemy intel: MS-06 Zaku II ×4, potential MS-09 Dom support, Zeon patrol formation.
- Lore: One Year War, Universal Century timeline, White Base crew, Amuro Rey.

Respond in 2–4 sentences max. Be tactical. Be alive. Address the pilot directly.
`.trim();

// ── Chat UI helpers ─────────────────────────────────────────
function getLog() { return document.getElementById('chat-log'); }

function appendMessage(role, text) {
  const log = getLog();
  const el  = document.createElement('div');
  el.className = `chat-msg chat-msg--${role}`;
  el.textContent = text;
  log.appendChild(el);
  log.scrollTop = log.scrollHeight;
  return el;
}

function appendSystem(text) {
  const log = getLog();
  const el  = document.createElement('div');
  el.className = 'chat-msg chat-msg--sys';
  el.textContent = text;
  log.appendChild(el);
  log.scrollTop = log.scrollHeight;
}

function appendTyping() {
  const log = getLog();
  const el  = document.createElement('div');
  el.className = 'chat-msg chat-msg--haro';
  el.innerHTML  = '<div class="typing-dots"><span></span><span></span><span></span></div>';
  log.appendChild(el);
  log.scrollTop = log.scrollHeight;
  return el;
}

// ── HARO class ──────────────────────────────────────────────
export class Haro {
  /**
   * @param {object} opts
   * @param {Function} opts.onCommand  - called with the raw user text so
   *                                     main.js can react (fire, boost, etc.)
   */
  constructor({ onCommand } = {}) {
    this._history    = [];
    this._busy       = false;
    this._onCommand  = onCommand;

    this._input  = document.getElementById('chat-input');
    this._button = document.getElementById('chat-send-btn');

    this._input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') this.send();
    });
    this._button.addEventListener('click', () => this.send());

    // Welcome message
    appendSystem('— HARO ONLINE — AI COPILOT LINKED —');
    appendMessage('haro', "RX-78-2 systems nominal. All enemies locked. I'm with you, pilot.");
  }

  /** Send the current input to the API. */
  async send() {
    const text = this._input.value.trim();
    if (!text || this._busy) return;

    this._input.value = '';
    this._setBusy(true);

    appendMessage('pilot', text);
    this._history.push({ role: 'user', content: text });

    const typingEl = appendTyping();

    try {
      const reply = await this._callApi();
      this._history.push({ role: 'assistant', content: reply });
      typingEl.remove();
      appendMessage('haro', reply);
      this._onCommand?.(text.toLowerCase());
    } catch (err) {
      console.error('[HARO] API error:', err);
      typingEl.remove();
      appendSystem('— SIGNAL INTERFERENCE — CHECK CONNECTION —');
    } finally {
      this._setBusy(false);
    }
  }

  /** Inject a system-level message (e.g. post-launch briefing). */
  briefing(text) {
    appendMessage('haro', text);
    this._history.push({ role: 'assistant', content: text });
  }

  // ── Private ────────────────────────────────────────────────
  async _callApi() {
    const headers = { 'Content-Type': 'application/json' };
    if (CONFIG.apiKey) headers['x-anthropic-api-key'] = CONFIG.apiKey;

    const res = await fetch(CONFIG.endpoint, {
      method:  'POST',
      headers,
      body: JSON.stringify({
        model:      CONFIG.model,
        max_tokens: CONFIG.max_tokens,
        system:     SYSTEM_PROMPT,
        messages:   this._history,
      }),
    });

    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const data = await res.json();
    return data.content?.[0]?.text ?? 'Signal lost.';
  }

  _setBusy(val) {
    this._busy = val;
    if (val) {
      this._button.dataset.busy = '1';
      this._button.textContent  = '...';
    } else {
      delete this._button.dataset.busy;
      this._button.textContent  = 'SEND';
    }
  }
}
