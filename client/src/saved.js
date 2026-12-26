// Checklist ticks and the chosen state. They stay in this browser and are never sent with a name or account.
const PREFIX = 'electionsaathi-', memory = {}; // "memory" is only for the chosen state, when storage is off.
const read = key => { try { return JSON.parse(localStorage.getItem(PREFIX + key)); } catch { return null; } };
// The same shape as a server error, so pages handle both in one way.
const write = (key, value) => { try { localStorage.setItem(PREFIX + key, JSON.stringify(value)); } catch { throw Object.assign(new Error('storage_off'), { response: { data: { error: { code: 'storage_off' } } } }); } };

const ticks = () => { const v = read('ticks'); return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; };
export const ticksFor = id => { const v = ticks()[id]; return Array.isArray(v) ? v : []; };
export const saveTicks = (id, done) => write('ticks', { ...ticks(), [id]: done });

export const chosenState = () => memory.state ?? read('state');
export const chooseState = code => { memory.state = code ?? ''; try { write('state', code); } catch { /* kept until the page is closed */ } };
