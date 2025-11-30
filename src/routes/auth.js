const express = require('express');
const { register, login, refresh } = require('../controllers/auth');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.post('/refresh', authenticate, refresh);

module.exports = router;
