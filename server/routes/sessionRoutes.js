const express = require('express');
const router = express.Router();
const { createSession, endSession, getSessions } = require('../controllers/sessionController');
const validateObjectId = require('../middleware/validateObjectId');

router.post('/', createSession);
router.get('/', getSessions);
router.put('/:id/end', validateObjectId, endSession);

module.exports = router;