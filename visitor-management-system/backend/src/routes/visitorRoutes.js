const express = require('express');
const { 
  registerVisitor, 
  checkoutVisitor, 
  getHistory, 
  getDashboardStats 
} = require('../controllers/visitorController');
const { verifyToken } = require('../middleware/authMiddleware');

const router = express.Router();

// Apply JWT verification middleware to all visitor routes
router.use(verifyToken);

router.post('/register', registerVisitor);
router.post('/checkout', checkoutVisitor);
router.get('/history', getHistory);
router.get('/stats', getDashboardStats);

module.exports = router;
