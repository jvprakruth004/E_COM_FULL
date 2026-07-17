const ApiError = require('../utils/errors/ApiError');

function validateRequest(schema) {
  return (req, res, next) => {
    const payload = {
      body: req.body,
      query: req.query,
      params: req.params,
      headers: req.headers,
    };

    const result = schema.safeParse(payload);
    if (!result.success) {
      const issues = result.error.issues.map((i) => i.message);
      return next(new ApiError(400, 'Validation error', issues));
    }

    // Replace only body/query/params if schemas returned transformed output
    req.body = result.data.body;
    req.query = result.data.query;
    req.params = result.data.params;

    next();
  };
}

module.exports = { validateRequest };

