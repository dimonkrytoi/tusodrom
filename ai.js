// Настоящий ИИ для студии на своём сервере. Ключ берётся ТОЛЬКО из переменных окружения, на сайт он не попадает.
// Хватит любого одного ключа: GEMINI_API_KEY, GROQ_API_KEY или OPENROUTER_API_KEY. Если задать несколько, при лимите одного сработает следующий.
// Свой сервис с таким же форматом: AI_KEY, AI_URL (адрес до /chat/completions) и AI_MODEL.
// Лимиты: AI_PER_PLAYER — построек на игрока в день (обычно 5), AI_PER_DAY — на весь сайт в день (обычно 150).
const E = process.env, list = s => String(s || '').split(',').map(x => x.trim()).filter(Boolean);
const chain = [];
const add = (n, key, url, models, extra) => { if (key) for (const m of models) chain.push({ n, key: key.trim(), url, model: m, extra: extra || {}, till: 0 }); };
add('Свой ИИ', E.AI_KEY && E.AI_URL ? E.AI_KEY : '', String(E.AI_URL || '').replace(/\/+$/, '').replace(/(\/chat\/completions)?$/, '/chat/completions'), list(E.AI_MODEL).length ? list(E.AI_MODEL) : ['default']);
add('Gemini', E.GEMINI_API_KEY || E.GOOGLE_API_KEY, 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions', list(E.GEMINI_MODEL || 'gemini-3.8-flash,gemini-3.6-flash,gemini-3.5-flash-lite,gemini-3.1-flash-lite'), { reasoning_effort: E.AI_EFFORT || 'medium' });
add('Groq', E.GROQ_API_KEY, 'https://api.groq.com/openai/v1/chat/completions', list(E.GROQ_MODEL || 'openai/gpt-oss-120b'), { reasoning_effort: E.AI_EFFORT || 'low' });
add('OpenRouter', E.OPENROUTER_API_KEY, 'https://openrouter.ai/api/v1/chat/completions', list(E.OPENROUTER_MODEL || 'openrouter/free'));

// один запрос к одному сервису, ответ приходит кусочками
async function one(p, prompt, onText, signal, plain) {
  const r = await fetch(p.url, { method: 'POST', signal, headers: { 'content-type': 'application/json', authorization: 'Bearer ' + p.key }, body: JSON.stringify({ model: p.model, stream: true, messages: [{ role: 'user', content: prompt }], ...(plain ? {} : p.extra) }) });
  if (!r.ok) { const t = (await r.text().catch(() => '')).slice(0, 300), e = new Error(`${p.n} ${p.model}: ${r.status} ${t.replace(/\s+/g, ' ')}`); e.status = r.status; e.after = +r.headers.get('retry-after') || 0; throw e; }
  const dec = new TextDecoder(); let buf = '', out = '';
  const line = l => { l = l.trim(); if (!l.startsWith('data:')) return; const d = l.slice(5).trim(); if (!d || d === '[DONE]') return; let j; try { j = JSON.parse(d); } catch { return; } if (j.error) throw new Error(`${p.n}: ${String(j.error.message || 'ошибка').slice(0, 200)}`); const c = j.choices && j.choices[0], t = c && (c.delta && c.delta.content || c.message && c.message.content); if (t) { out += t; onText(t); } };
  for await (const ch of r.body) { buf += dec.decode(ch, { stream: true }); let i; while ((i = buf.indexOf('\n')) >= 0) { line(buf.slice(0, i)); buf = buf.slice(i + 1); } if (out.length > 60000) break; }
  line(buf);
  if (!out.trim()) throw new Error(`${p.n} ${p.model}: пустой ответ`);
  return out;
}
// по очереди пробуем всех, кто сейчас не в лимите
async function ask(prompt, onText, signal) {
  let last = null, sent = false;
  for (const p of chain) {
    if (p.till > Date.now()) continue;
    for (const plain of Object.keys(p.extra).length ? [false, true] : [false]) {
      try { const r = await one(p, prompt, t => { sent = true; onText(t); }, signal, plain); if (plain) p.extra = {}; return r; }
      catch (e) {
        if (signal && signal.aborted) throw e;
        last = e; console.error('ИИ:', e.message);
        if (sent) throw e;                                                   // часть уже показали, заново не начинаем
        if (e.status === 400 && !plain) continue; // модель не знает лишнюю настройку: пробуем без неё
        if (e.status === 429) p.till = Date.now() + Math.min(36e5, Math.max(30, e.after || 60) * 1000);
        else if (e.status === 401 || e.status === 403 || e.status === 404) p.till = Date.now() + 6e5;
        break;
      }
    }
  }
  const e = last || new Error('все ключи сейчас в лимите'); e.busy = true; throw e;
}
module.exports = chain.length ? { ask, name: chain[0].n, perPlayer: Math.max(1, +E.AI_PER_PLAYER || 5), perDay: Math.max(1, +E.AI_PER_DAY || 150), chain } : null;
