const express = require('express');
const { getSessions, startSession, getSessionById, stopSession } = require('../controllers/sessions');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.get('/', authenticate, getSessions);
router.post('/start', authenticate, startSession);
router.get('/:id', authenticate, getSessionById);
router.post('/:id/stop', authenticate, stopSession);

module.exports = router;
