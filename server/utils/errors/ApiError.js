class ApiError extends Error {
  constructor(statusCode, message, details) {
    super(message);
    this.status = statusCode;
    this.details = details;
  }
}

module.exports = ApiError;

