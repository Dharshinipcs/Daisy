import { HttpError } from "../utils/httpError.js";

export function notFoundHandler(req, _res, next) {
  next(new HttpError(404, `Route not found: ${req.method} ${req.originalUrl.split("?")[0]}`));
}

// Central error handler: every error ends up here and is turned into { error: { message } }.
// Internal details (stack traces, MongoDB messages) are logged on the server only.
export function errorHandler(err, req, res, _next) {
  let status = 500;
  let message = "Something went wrong on the server. Please try again.";
  let details;

  if (err instanceof HttpError) {
    status = err.status; message = err.message; details = err.details;
  } else if (err?.type === "entity.parse.failed") {
    status = 400; message = "Request body is not valid JSON.";
  } else if (err?.type === "entity.too.large") {
    status = 413; message = "Request body is too large.";
  } else if (err?.name === "ValidationError") {
    status = 400; message = "Some fields are invalid.";
    details = Object.values(err.errors || {}).map((e) => e.message);
  } else if (err?.name === "CastError") {
    status = 400; message = "Invalid value supplied.";
  } else if (err?.code === 11000) {
    status = 409; message = "That record already exists.";
  }

  if (status >= 500) console.error(`[error] ${req.method} ${req.originalUrl}`, err);
  const body = { error: { message } };
  if (details) body.error.details = details;
  res.status(status).json(body);
}
