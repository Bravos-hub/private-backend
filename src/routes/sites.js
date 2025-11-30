const express = require('express');
const { getSites, createSite, getSiteById, updateSite, deleteSite } = require('../controllers/sites');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.get('/', authenticate, getSites);
router.post('/', authenticate, createSite);
router.get('/:id', authenticate, getSiteById);
router.put('/:id', authenticate, updateSite);
router.delete('/:id', authenticate, deleteSite);

module.exports = router;
