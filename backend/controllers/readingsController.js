
const pool = require('../config/db');

const addReading = async (req, res) => {
    try {
        const { reading_date, time_slot, glucose_value } = req.body;

        // 1. Check required fields
        if (!reading_date || !time_slot || glucose_value === undefined || glucose_value === '') {
            return res.status(400).json({
                message: 'All fields are required'
            });
        }

        // 2. Validate date format
        if (!/^\d{4}-\d{2}-\d{2}$/.test(reading_date)) {
            return res.status(400).json({
                message: 'Invalid date format. Use YYYY-MM-DD'
            });
        }

        // 3. Validate glucose value
        const value = Number(glucose_value);

        if (!Number.isInteger(value) || value < 40 || value > 600) {
            return res.status(400).json({
                message: 'Glucose value must be a whole number between 40 and 600'
            });
        }

        // 4. Validate time slot
        const allowedSlots = [
            'Morning (fasting)',
            'After breakfast',
            'After lunch',
            'After dinner'
        ];

        if (!allowedSlots.includes(time_slot)) {
            return res.status(400).json({
                message: 'Invalid time slot'
            });
        }

        // 5. Prevent future dates
        const dateCheck = await pool.query(
            'SELECT $1::date > CURRENT_DATE AS is_future',
            [reading_date]
        );

        if (dateCheck.rows[0].is_future) {
            return res.status(400).json({
                message: 'Future dates are not allowed'
            });
        }

        // 6. Insert reading for the logged-in user
        const result = await pool.query(
            `INSERT INTO readings
             (user_id, reading_date, time_slot, glucose_value)
             VALUES ($1, $2, $3, $4)
             RETURNING *`,
            [req.user.id, reading_date, time_slot, value]
        );

        res.status(201).json({
            message: 'Glucose reading added successfully',
            reading: result.rows[0]
        });

    } catch (error) {
        console.error(error);

        // Duplicate reading for the same date and slot
        if (error.code === '23505') {
            return res.status(409).json({
                message: 'A reading already exists for this time slot on this date'
            });
        }

        res.status(500).json({
            message: 'Server error while adding reading'
        });
    }
};


const updateReading = async (req, res) => {
    try {
        const { id } = req.params;
        const { reading_date, time_slot, glucose_value } = req.body;

        if (!reading_date || !time_slot || glucose_value === undefined || glucose_value === '') {
            return res.status(400).json({
                message: 'All fields are required'
            });
        }

        if (!/^\d{4}-\d{2}-\d{2}$/.test(reading_date)) {
            return res.status(400).json({
                message: 'Invalid date format'
            });
        }

        const value = Number(glucose_value);

        if (!Number.isInteger(value) || value < 40 || value > 600) {
            return res.status(400).json({
                message: 'Glucose value must be between 40 and 600'
            });
        }

        const allowedSlots = [
            'Morning (fasting)',
            'After breakfast',
            'After lunch',
            'After dinner'
        ];

        if (!allowedSlots.includes(time_slot)) {
            return res.status(400).json({
                message: 'Invalid time slot'
            });
        }

        const dateCheck = await pool.query(
            'SELECT $1::date > CURRENT_DATE AS is_future',
            [reading_date]
        );

        if (dateCheck.rows[0].is_future) {
            return res.status(400).json({
                message: 'Future dates are not allowed'
            });
        }

        const result = await pool.query(
            `UPDATE readings
             SET reading_date = $1,
                 time_slot = $2,
                 glucose_value = $3
             WHERE id = $4 AND user_id = $5
             RETURNING
    id,
    TO_CHAR(reading_date, 'YYYY-MM-DD') AS reading_date,
    time_slot,
    glucose_value,
    created_at`,
            [reading_date, time_slot, value, id, req.user.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: 'Reading not found'
            });
        }

        res.status(200).json({
            message: 'Reading updated successfully',
            reading: result.rows[0]
        });

    } catch (error) {
        console.error(error);

        if (error.code === '23505') {
            return res.status(409).json({
                message: 'A reading already exists for this time slot on this date'
            });
        }

        res.status(500).json({
            message: 'Server error while updating reading'
        });
    }
};


const deleteReading = async (req, res) => {
    try {
        const { id } = req.params;

        const result = await pool.query(
            `DELETE FROM readings
             WHERE id = $1 AND user_id = $2
             RETURNING *`,
            [id, req.user.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: 'Reading not found'
            });
        }

        res.status(200).json({
            message: 'Reading deleted successfully',
            reading: result.rows[0]
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: 'Server error while deleting reading'
        });
    }
};

const getReadings = async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT
    id,
    TO_CHAR(reading_date, 'YYYY-MM-DD') AS reading_date,
    time_slot,
    glucose_value,
    created_at
 FROM readings
 WHERE user_id = $1
 ORDER BY reading_date DESC, created_at DESC`,
            [req.user.id]
        );

        res.status(200).json({
            message: 'Readings fetched successfully',
            count: result.rows.length,
            readings: result.rows
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: 'Server error while fetching readings'
        });
    }
};


module.exports = { addReading, getReadings, updateReading, deleteReading };
