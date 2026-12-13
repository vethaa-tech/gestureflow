const express = require('express');
const router = express.Router();
const { recordActivity, getRecentActivity } = require('../controllers/gestureController');

router.post('/', recordActivity);
router.get('/recent', getRecentActivity);

module.exports = router;