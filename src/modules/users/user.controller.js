const { asyncHandler } = require('../../utils/asyncHandler');
const { ApiResponse } = require('../../utils/apiResponse');
const userService = require('./user.service');

const userController = {
  /**
   * POST /api/v1/users/onboard
   * Capture onboarding information for the trader
   */
  onboard: asyncHandler(async (req, res) => {
    const user = await userService.onboardUser(req.userId, req.body);
    ApiResponse.created(res, user, 'Onboarding completed successfully');
  }),

  /**
   * GET /api/v1/users/me
   * Get current user profile
   */
  getMe: asyncHandler(async (req, res) => {
    const user = await userService.getUserById(req.userId);
    ApiResponse.success(res, user, 'User profile retrieved');
  }),

  /**
   * PUT /api/v1/users/me
   * Update current user profile
   */
  updateMe: asyncHandler(async (req, res) => {
    const user = await userService.updateUser(req.userId, req.body);
    ApiResponse.success(res, user, 'Profile updated successfully');
  }),
};

module.exports = userController;
