const express = require('express');
const { getChargers, createCharger, getChargerById, getChargerStatus, updateCharger, deleteCharger } = require('../controllers/chargers');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.get('/', authenticate, getChargers);
router.post('/', authenticate, createCharger);
router.get('/:id', authenticate, getChargerById);
router.get('/:id/status', authenticate, getChargerStatus);
router.put('/:id', authenticate, updateCharger);
router.delete('/:id', authenticate, deleteCharger);

module.exports = router;
