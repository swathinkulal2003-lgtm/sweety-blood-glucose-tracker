
import { useState, useEffect } from 'react';
import API from '../services/api';
import '../App.css';

function Dashboard() {
    const [readings, setReadings] = useState([]);
    const [message, setMessage] = useState('');

    const today = new Date().toLocaleDateString('en-CA');

    const [reportType, setReportType] = useState('daily');
    const [reportDate, setReportDate] = useState(today);
    const [reportData, setReportData] = useState(null);
    const [reportMessage, setReportMessage] = useState('');

    const [editingId, setEditingId] = useState(null);

    const [editData, setEditData] = useState({
        reading_date: '',
        time_slot: '',
        glucose_value: ''
    });

    const [formData, setFormData] = useState({
        reading_date: today,
        time_slot: 'Morning (fasting)',
        glucose_value: ''
    });

    // Fetch all readings
    const fetchReadings = async () => {
        try {
            const response = await API.get('/readings');
            setReadings(response.data.readings);
        } catch (error) {
            setMessage('Unable to fetch readings');
        }
    };

    useEffect(() => {
        fetchReadings();
    }, []);

    // Handle add reading form changes
    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    // Add reading
    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            const response = await API.post('/readings', {
                ...formData,
                glucose_value: Number(formData.glucose_value)
            });

            setMessage(response.data.message);

            setFormData({
                reading_date: today,
                time_slot: 'Morning (fasting)',
                glucose_value: ''
            });

            fetchReadings();

        } catch (error) {
            setMessage(
                error.response?.data?.message || 'Unable to add reading'
            );
        }
    };

    // Delete reading
    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this reading?')) {
            return;
        }

        try {
            const response = await API.delete(`/readings/${id}`);

            setMessage(response.data.message);
            fetchReadings();

        } catch (error) {
            setMessage('Unable to delete reading');
        }
    };

    // Select reading for editing
    const handleEdit = (reading) => {
        setEditingId(reading.id);

        setEditData({
            reading_date: reading.reading_date.slice(0, 10),
            time_slot: reading.time_slot,
            glucose_value: reading.glucose_value
        });
    };

    // Update reading
    const handleUpdate = async (e) => {
        e.preventDefault();

        try {
            const response = await API.put(
                `/readings/${editingId}`,
                {
                    ...editData,
                    glucose_value: Number(editData.glucose_value)
                }
            );

            setMessage(response.data.message);
            setEditingId(null);
            fetchReadings();

        } catch (error) {
            setMessage(
                error.response?.data?.message || 'Unable to update reading'
            );
        }
    };

    // Generate reports
    const handleReport = async () => {
        try {
            let response;

            if (reportType === 'daily') {
                response = await API.get(
                    `/reports/daily?date=${reportDate}`
                );
            } else if (reportType === 'month-to-date') {
                response = await API.get('/reports/month-to-date');
            } else {
                response = await API.get('/reports/previous-month');
            }

            setReportData(response.data);
            setReportMessage('');

        } catch (error) {
            setReportData(null);
            setReportMessage(
                error.response?.data?.message || 'Unable to fetch report'
            );
        }
    };

    // Logout
    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/login';
    };

    // Dashboard UI
    return (
        <div className="dashboard-container">

            {/* Header */}
            <header className="dashboard-header">
                <div>
                    <h1>Sweety Dashboard</h1>
                    <p>Your Blood Glucose Tracker</p>
                </div>

                <button onClick={handleLogout}>
                    Logout
                </button>
            </header>

            {/* Add Reading Section */}
            <section className="dashboard-section">
                <h2>Add Blood Glucose Reading</h2>

                <form
                    onSubmit={handleSubmit}
                    className="dashboard-form"
                >
                    <div>
                        <label>Date</label>
                        <input
                            type="date"
                            name="reading_date"
                            value={formData.reading_date}
                            max={today}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div>
                        <label>Time Slot</label>
                        <select
                            name="time_slot"
                            value={formData.time_slot}
                            onChange={handleChange}
                        >
                            <option>Morning (fasting)</option>
                            <option>After breakfast</option>
                            <option>After lunch</option>
                            <option>After dinner</option>
                        </select>
                    </div>

                    <div>
                        <label>Glucose Value (mg/dL)</label>
                        <input
                            type="number"
                            name="glucose_value"
                            min="40"
                            max="600"
                            step="1"
                            value={formData.glucose_value}
                            onChange={handleChange}
                            placeholder="Enter glucose value"
                            required
                        />
                    </div>

                    <button type="submit">
                        Save Reading
                    </button>
                </form>

                {message && (
                    <p className="dashboard-message">
                        {message}
                    </p>
                )}
            </section>

            {/* Reports Section */}
            <section className="dashboard-section">
                <h2>Glucose Reports</h2>

                <div className="report-controls">
                    <div>
                        <label>Select Report</label>
                        <select
                            value={reportType}
                            onChange={(e) => {
                                setReportType(e.target.value);
                                setReportData(null);
                                setReportMessage('');
                            }}
                        >
                            <option value="daily">Daily Report</option>
                            <option value="month-to-date">
                                Month-to-Date Report
                            </option>
                            <option value="previous-month">
                                Previous Month Report
                            </option>
                        </select>
                    </div>

                    {reportType === 'daily' && (
                        <div>
                            <label>Select Date</label>
                            <input
                                type="date"
                                value={reportDate}
                                max={today}
                                onChange={(e) => setReportDate(e.target.value)}
                            />
                        </div>
                    )}

                    <button onClick={handleReport}>
                        Generate Report
                    </button>
                </div>

                {reportMessage && (
                    <p className="dashboard-message">
                        {reportMessage}
                    </p>
                )}

                {reportData && (
                    <div>
                        <h3>{reportData.message}</h3>

                        <div className="report-summary">
                            <div className="summary-card">
                                <p>Highest</p>
                                <h3>
                                    {reportData.summary.highest ?? 'No data'}
                                </h3>
                            </div>

                            <div className="summary-card">
                                <p>Lowest</p>
                                <h3>
                                    {reportData.summary.lowest ?? 'No data'}
                                </h3>
                            </div>

                            <div className="summary-card">
                                <p>Average</p>
                                <h3>
                                    {reportData.summary.average ?? 'No data'}
                                </h3>
                            </div>

                            <div className="summary-card">
                                <p>Total Readings</p>
                                <h3>
                                    {reportData.summary.total_readings}
                                </h3>
                            </div>
                        </div>

                        {reportType === 'daily' && (
                            <>
                                <h3>Daily Readings</h3>

                                {reportData.readings.length === 0 ? (
                                    <p>No readings available for this date.</p>
                                ) : (
                                    reportData.readings.map((reading) => (
                                        <div
                                            className="report-reading"
                                            key={reading.id}
                                        >
                                            <p>
                                                Time: {reading.time_slot}
                                            </p>
                                            <p>
                                                Glucose: {reading.glucose_value} mg/dL
                                            </p>
                                        </div>
                                    ))
                                )}
                            </>
                        )}
                    </div>
                )}
            </section>

            {/* Display Readings Section */}
            <section className="dashboard-section">
                <h2>Your Readings</h2>

                {readings.length === 0 ? (
                    <p>
                        No readings available. Add your first reading!
                    </p>
                ) : (
                    <div className="reading-list">
                        {readings.map((reading) => (
                            <div
                                className="reading-card"
                                key={reading.id}
                            >
                                <h3>
                                    {reading.glucose_value} mg/dL
                                </h3>

                                <p>
                                    <strong>Date:</strong>{' '}
                                    {new Date(
                                        reading.reading_date
                                    ).toLocaleDateString('en-IN')}
                                </p>

                                <p>
                                    <strong>Time:</strong>{' '}
                                    {reading.time_slot}
                                </p>

                                <div className="reading-actions">
                                    <button
                                        onClick={() => handleEdit(reading)}
                                    >
                                        Edit
                                    </button>

                                    <button
                                        className="delete-button"
                                        onClick={() => handleDelete(reading.id)}
                                    >
                                        Delete
                                    </button>
                                </div>

                                {/* Edit Reading Form */}
                                {editingId === reading.id && (
                                    <form
                                        onSubmit={handleUpdate}
                                        className="edit-form"
                                    >
                                        <h3>Edit Reading</h3>

                                        <div>
                                            <label>Date</label>
                                            <input
                                                type="date"
                                                value={editData.reading_date}
                                                max={today}
                                                required
                                                onChange={(e) =>
                                                    setEditData({
                                                        ...editData,
                                                        reading_date: e.target.value
                                                    })
                                                }
                                            />
                                        </div>

                                        <div>
                                            <label>Time Slot</label>
                                            <select
                                                value={editData.time_slot}
                                                onChange={(e) =>
                                                    setEditData({
                                                        ...editData,
                                                        time_slot: e.target.value
                                                    })
                                                }
                                            >
                                                <option>Morning (fasting)</option>
                                                <option>After breakfast</option>
                                                <option>After lunch</option>
                                                <option>After dinner</option>
                                            </select>
                                        </div>

                                        <div>
                                            <label>Glucose Value</label>
                                            <input
                                                type="number"
                                                min="40"
                                                max="600"
                                                step="1"
                                                value={editData.glucose_value}
                                                required
                                                onChange={(e) =>
                                                    setEditData({
                                                        ...editData,
                                                        glucose_value: e.target.value
                                                    })
                                                }
                                            />
                                        </div>

                                        <button type="submit">
                                            Update Reading
                                        </button>

                                        <button
                                            type="button"
                                            className="secondary-button"
                                            onClick={() => setEditingId(null)}
                                        >
                                            Cancel
                                        </button>
                                    </form>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </section>

        </div>
    );
}

export default Dashboard;
