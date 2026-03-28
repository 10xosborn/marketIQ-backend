/**
 * Zod Validation Middleware Factory
 * 
 * WHY Zod over Joi? Zod offers TypeScript-first design with better
 * error messages, smaller bundle size, and composable schemas.
 * Even in JS, Zod's parse() gives structured error details that
 * map cleanly to our standardized API error format.
 */
const { ZodError } = require('zod');

/**
 * Creates validation middleware for a specific request component.
 * @param {import('zod').ZodSchema} schema - Zod schema to validate against
 * @param {'body' | 'query' | 'params'} source - Which part of req to validate
 */
function validate(schema, source = 'body') {
  return (req, res, next) => {
    try {
      // parse() throws on failure; parseAsync() not needed for sync schemas
      const validated = schema.parse(req[source]);
      // Replace raw input with validated + transformed data
      req[source] = validated;
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const details = error.errors.map((e) => ({
          field: e.path.join('.'),
          message: e.message,
          code: e.code,
        }));

        return res.status(400).json({
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Input validation failed',
            details,
          },
        });
      }
      next(error);
    }
  };
}

module.exports = { validate };
