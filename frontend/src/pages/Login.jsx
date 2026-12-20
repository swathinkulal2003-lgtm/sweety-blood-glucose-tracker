
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API from '../services/api';
import '../App.css';

function Login() {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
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
            const response = await API.post('/auth/login', formData);

            localStorage.setItem('token', response.data.token);
            localStorage.setItem('user', JSON.stringify(response.data.user));

            navigate('/dashboard');

        } catch (error) {
            setMessage(
                error.response?.data?.message || 'Login failed'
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
                    Welcome Back!
                </h2>

                <form onSubmit={handleSubmit}>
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
                        placeholder="Enter your password"
                        value={formData.password}
                        onChange={handleChange}
                        required
                    />

                    <button type="submit">Login</button>
                </form>

                {message && (
                    <p style={{ color: 'red', marginTop: '15px', textAlign: 'center' }}>
                        {message}
                    </p>
                )}

                <p className="auth-footer">
                    Don't have an account? <Link to="/signup">Sign Up</Link>
                </p>

            </div>
        </div>
    );
}

export default Login;
