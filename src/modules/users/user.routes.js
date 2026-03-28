const express = require('express');
const router = express.Router();
const userController = require('./user.controller');
const { validate } = require('../../middleware/validator');
const { onboardUserSchema, updateUserSchema } = require('./user.validator');

router.post('/onboard', validate(onboardUserSchema), userController.onboard);
router.get('/me', userController.getMe);
router.put('/me', validate(updateUserSchema), userController.updateMe);

module.exports = router;
