import axios from 'axios';
import { chosenState, saveTicks, ticksFor } from '../saved.js';

export const http = axios.create({ baseURL: '/api', timeout: 15000, headers: { 'X-Requested-With': 'ElectionSaathi' } });

// Turns any failure into { code, fields } so pages never deal with network details.
export function readError(e) {
  const err = e?.response?.data?.error;
  return err?.code ? { code: err.code, fields: err.fields ?? {} } : { code: e?.response ? 'server_error' : 'offline', fields: {} };
}
// Only administrators sign in.
export const authApi = {
  me: () => http.get('/auth/me').then(r => r.data.user),
  signIn: d => http.post('/auth/login', d).then(r => r.data.user),
  signOut: () => http.post('/auth/logout'),
  changePassword: d => http.put('/users/me/password', d).then(r => r.data.user)
};
export const guideApi = {
  // Ticks come from this device.
  list: () => http.get('/guides').then(r => r.data.guides.map(g => { const saved = ticksFor(g.id); return { ...g, done: g.items.map(i => i.id).filter(id => saved.includes(id)) }; })),
  progress: async (id, done) => { saveTicks(id, done); return done; },
  review: () => http.get('/admin/guides').then(r => r.data.guides),
  approve: (id, version) => http.put(`/admin/guides/${id}/approval`, { version }).then(r => r.data.approved),
  withdraw: id => http.delete(`/admin/guides/${id}/approval`).then(r => r.data.approved)
};
export const askAssistant = question => http.post('/assistant', { question }).then(r => r.data);
export const announcementApi = {
  list: () => http.get('/announcements', { params: { state: chosenState() || undefined } }).then(r => r.data.announcements),
  add: d => http.post('/announcements', d).then(r => r.data.announcement),
  remove: id => http.delete(`/announcements/${id}`)
};
export const emailApi = {
  forgot: email => http.post('/email/forgot', { email }),
  reset: (token, newPassword) => http.post('/email/reset', { token, newPassword })
};
export const metaApi = { states: () => http.get('/states').then(r => r.data.states) };
