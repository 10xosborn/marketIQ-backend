/**
 * Standardized API Response Helpers
 * 
 * WHY standardize responses? Every endpoint returns the same shape:
 * { success: true/false, data: ..., message: ..., meta: ... }
 * 
 * This makes the frontend team's life much easier — they always know
 * what shape to expect, regardless of which endpoint they call.
 */

class ApiResponse {
  /**
   * Success response with data
   */
  static success(res, data, message = 'Success', statusCode = 200, meta = null) {
    const response = {
      success: true,
      message,
      data,
    };

    if (meta) {
      response.meta = meta;
    }

    return res.status(statusCode).json(response);
  }

  /**
   * Created response (201)
   */
  static created(res, data, message = 'Resource created successfully') {
    return ApiResponse.success(res, data, message, 201);
  }

  /**
   * Paginated list response with metadata
   */
  static paginated(res, data, pagination, message = 'Success') {
    return ApiResponse.success(res, data, message, 200, { pagination });
  }

  /**
   * No content response (204)
   */
  static noContent(res) {
    return res.status(204).send();
  }
}

module.exports = { ApiResponse };
