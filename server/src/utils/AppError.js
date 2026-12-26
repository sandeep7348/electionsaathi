// An error that is safe to show. The client translates "code"; "message" is the English fallback.
export class AppError extends Error {
  constructor(status, code, message, fields) { super(message); Object.assign(this, { status, code, fields }); }
}
