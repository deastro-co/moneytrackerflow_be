const express = require('express');
const router = express.Router();
const statisticsController = require('../controllers/statisticsController');
const authMiddleware = require('../middleware/auth');

router.use(authMiddleware);

router.get('/summary', statisticsController.getSummary);
router.get('/categories', statisticsController.getCategoryStats);
router.get('/weekly', statisticsController.getWeeklyStats);

module.exports = router;
