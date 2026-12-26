import nodemailer from 'nodemailer';

// Returns { send, check }, or null when email is not set up. To change provider, change the SMTP settings.
export function makeMailer({ SMTP_HOST: host, SMTP_PORT: port, SMTP_USER: user, SMTP_PASS: pass }) {
  if (!user || !pass) return null;
  const transport = nodemailer.createTransport({ host, port, secure: port === 465, requireTLS: port === 587, auth: { user, pass }, connectionTimeout: 10000, greetingTimeout: 10000, socketTimeout: 20000 });
  return { send: ({ to, subject, text }) => transport.sendMail({ from: { name: 'ElectionSaathi', address: user }, to: { name: '', address: to }, subject, text }), check: () => transport.verify() };
}
