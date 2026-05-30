import { ApiError } from "../utils/ApiError.js";

export function requireFields(...fields) {
  return (req, res, next) => {
    const missing = fields.filter((field) => req.body[field] === undefined || req.body[field] === "");

    if (missing.length > 0) {
      return next(new ApiError(400, `Missing required field(s): ${missing.join(", ")}.`));
    }

    next();
  };
}
