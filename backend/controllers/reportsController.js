const pool = require('../config/db');

const getDailyReport = async (req, res) => {
    try {
        const { date } = req.query;

        if (!date) {
            return res.status(400).json({
                message: 'Please provide a date'
            });
        }

        const result = await pool.query(
            `SELECT
                id,
                TO_CHAR(reading_date, 'YYYY-MM-DD') AS reading_date,
                time_slot,
                glucose_value
             FROM readings
             WHERE user_id = $1
             AND reading_date = $2
             ORDER BY
                CASE time_slot
                    WHEN 'Morning (fasting)' THEN 1
                    WHEN 'After breakfast' THEN 2
                    WHEN 'After lunch' THEN 3
                    WHEN 'After dinner' THEN 4
                END`,
            [req.user.id, date]
        );

        const summary = await pool.query(
            `SELECT
                MAX(glucose_value) AS highest,
                MIN(glucose_value) AS lowest,
                ROUND(AVG(glucose_value), 1) AS average,
                COUNT(*) AS total_readings
             FROM readings
             WHERE user_id = $1
             AND reading_date = $2`,
            [req.user.id, date]
        );

        res.status(200).json({
            message: 'Daily report fetched successfully',
            date,
            summary: summary.rows[0],
            readings: result.rows
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: 'Error generating daily report'
        });
    }
};

const getMonthToDateReport = async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT
                MAX(glucose_value) AS highest,
                MIN(glucose_value) AS lowest,
                ROUND(AVG(glucose_value), 1) AS average,
                COUNT(*) AS total_readings
             FROM readings
             WHERE user_id = $1
             AND reading_date >= DATE_TRUNC('month', CURRENT_DATE)::date
             AND reading_date <= CURRENT_DATE`,
            [req.user.id]
        );

        res.status(200).json({
            message: 'Month-to-date report fetched successfully',
            period: 'Current month',
            summary: result.rows[0]
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: 'Error generating month-to-date report'
        });
    }
};

const getPreviousMonthReport = async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT
                MAX(glucose_value) AS highest,
                MIN(glucose_value) AS lowest,
                ROUND(AVG(glucose_value), 1) AS average,
                COUNT(*) AS total_readings
             FROM readings
             WHERE user_id = $1
             AND reading_date >=
                 (DATE_TRUNC('month', CURRENT_DATE) - INTERVAL '1 month')::date
             AND reading_date <
                 DATE_TRUNC('month', CURRENT_DATE)::date`,
            [req.user.id]
        );

        res.status(200).json({
            message: 'Previous month report fetched successfully',
            period: 'Previous month',
            summary: result.rows[0]
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: 'Error generating previous month report'
        });
    }
};

module.exports = {
    getDailyReport,
    getMonthToDateReport,
    getPreviousMonthReport
};