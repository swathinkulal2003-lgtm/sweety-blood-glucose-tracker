
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API from '../services/api';
import '../App.css';

function Signup() {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: ''
    });

    const [message, setMessage] = useState('');

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            const response = await API.post('/auth/register', formData);

            setMessage(response.data.message);

            setTimeout(() => {
                navigate('/login');
            }, 1000);

        } catch (error) {
            setMessage(
                error.response?.data?.message || 'Signup failed'
            );
        }
    };

    return (
        <div className="auth-container">
            <div className="auth-card">

                <h1>Sweety</h1>

                <p className="auth-subtitle">
                    Blood Glucose Tracker
                </p>

                <h2 style={{ textAlign: 'center', marginBottom: '20px' }}>
                    Create Your Account
                </h2>

                <form onSubmit={handleSubmit}>
                    <label>Full Name</label>
                    <input
                        type="text"
                        name="name"
                        placeholder="Enter your full name"
                        value={formData.name}
                        onChange={handleChange}
                        required
                    />

                    <label>Email Address</label>
                    <input
                        type="email"
                        name="email"
                        placeholder="Enter your email"
                        value={formData.email}
                        onChange={handleChange}
                        required
                    />

                    <label>Password</label>
                    <input
                        type="password"
                        name="password"
                        placeholder="Create a password"
                        value={formData.password}
                        onChange={handleChange}
                        required
                    />

                    <button type="submit">Create Account</button>
                </form>

                {message && (
                    <p style={{ marginTop: '15px', textAlign: 'center', color: 'green' }}>
                        {message}
                    </p>
                )}

                <p className="auth-footer">
                    Already have an account? <Link to="/login">Login</Link>
                </p>

            </div>
        </div>
    );
}

export default Signup;
