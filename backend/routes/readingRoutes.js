
const express = require('express');
const router = express.Router();

const authenticateToken = require('../middleware/authMiddleware');
const {
    addReading,
    getReadings,
    updateReading,
    deleteReading
} = require('../controllers/readingsController');

// Protected route to add a glucose reading
router.post('/', authenticateToken, addReading);
// Get all readings of the logged-in user
router.get('/', authenticateToken, getReadings);
// Update a glucose reading
router.put('/:id', authenticateToken, updateReading);
//delete a glucose reading
router.delete('/:id', authenticateToken, deleteReading);
module.exports = router;
