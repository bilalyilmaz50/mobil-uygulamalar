// Güncellenmemiş eski Android System WebView sürümleri için eksik özellikler.
if (!Array.prototype.at) Object.defineProperty(Array.prototype, 'at', { value(i) { return this[i < 0 ? this.length + i : i]; }, configurable: true, writable: true });
if (typeof AbortSignal !== 'undefined' && !AbortSignal.timeout) AbortSignal.timeout = ms => { const c = new AbortController(); setTimeout(() => c.abort(), ms); return c.signal; };
