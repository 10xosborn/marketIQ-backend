const User = require('../../models/User');
const { NotFoundError } = require('../../errors');
const logger = require('../../config/logger');

class UserService {
  /**
   * Onboard a new user — or update if they already exist (idempotent).
   * WHY idempotent? If the frontend retries a failed onboarding request,
   * we don't want to create duplicates.
   */
  async onboardUser(userId, userData) {
    let user = await User.findById(userId);

    if (user) {
      // User exists — update with new onboarding data
      Object.assign(user, userData, { onboardingCompleted: true });
      await user.save();
      logger.info('User onboarding updated', { userId: user._id });
    } else {
      // New user — create with onboarding data
      user = await User.create({
        _id: userId,
        ...userData,
        onboardingCompleted: true,
      });
      logger.info('New user onboarded', { userId: user._id });
    }

    return user;
  }

  async getUserById(userId) {
    const user = await User.findById(userId);
    if (!user) {
      throw new NotFoundError('User');
    }
    return user;
  }

  async updateUser(userId, updateData) {
    const user = await User.findByIdAndUpdate(
      userId,
      { $set: updateData },
      { new: true, runValidators: true }
    );

    if (!user) {
      throw new NotFoundError('User');
    }

    logger.info('User profile updated', { userId: user._id });
    return user;
  }
}

module.exports = new UserService();
