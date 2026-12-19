const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const validate = require('../middleware/validate');
const { userRegisterSchema, userLoginSchema } = require('../models/userSchema.zod');

router.post('/register', validate(userRegisterSchema), authController.register);
router.post('/login', validate(userLoginSchema), authController.login);
router.get('/me', authController.me);

module.exports = router;