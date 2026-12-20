
const pool = require('./config/db');
const bcrypt = require('bcryptjs');

const seedDatabase = async () => {
    try {
        const hashedPassword = await bcrypt.hash('Demo@123', 10);

        // Create demo user
        const userResult = await pool.query(
            `INSERT INTO users (name, email, password_hash)
             VALUES ($1, $2, $3)
             ON CONFLICT (email)
             DO UPDATE SET
                name = EXCLUDED.name,
                password_hash = EXCLUDED.password_hash
             RETURNING id`,
            ['Demo User', 'demo@sweety.com', hashedPassword]
        );

        const userId = userResult.rows[0].id;

        // Add sample readings for today
        const readings = [
            ['Morning (fasting)', 110],
            ['After breakfast', 125],
            ['After lunch', 118],
            ['After dinner', 130]
        ];

        for (const [slot, value] of readings) {
            await pool.query(
                `INSERT INTO readings
                 (user_id, reading_date, time_slot, glucose_value)
                 VALUES ($1, CURRENT_DATE, $2, $3)
                 ON CONFLICT (user_id, reading_date, time_slot)
                 DO NOTHING`,
                [userId, slot, value]
            );
        }

        // Add a sample reading for the previous month
        await pool.query(
            `INSERT INTO readings
             (user_id, reading_date, time_slot, glucose_value)
             VALUES (
                $1,
                (DATE_TRUNC('month', CURRENT_DATE) - INTERVAL '1 month' + INTERVAL '5 days')::date,
                'Morning (fasting)',
                115
             )
             ON CONFLICT (user_id, reading_date, time_slot)
             DO NOTHING`,
            [userId]
        );

        console.log('Demo data inserted successfully!');
        console.log('Email: demo@sweety.com');
        console.log('Password: Demo@123');

    } catch (error) {
        console.error('Error inserting seed data:', error);
    } finally {
        await pool.end();
    }
};

seedDatabase();
