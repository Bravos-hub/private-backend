const express = require('express');
const { getProfile, updateProfile } = require('../controllers/users');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.get('/profile', authenticate, getProfile);
router.put('/profile', authenticate, updateProfile);

module.exports = router;
