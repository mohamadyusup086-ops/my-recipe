// Error dengan kode status HTTP. Dilempar dari controller/middleware,
// lalu diubah menjadi respons JSON oleh errorHandler.
class HttpError extends Error {
  constructor(status, message, errors) {
    super(message);
    this.status = status;
    this.errors = errors;
  }
}

module.exports = HttpError;
