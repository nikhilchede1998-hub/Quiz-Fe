// ErrorPage.js
import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

const ErrorPage = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const errorMessage = location.state?.error || "An unknown error occurred."; // Get error message from location state

    const handleRedirectToLogin = () => {
        navigate('/login'); // Navigate to the login page
    };

    return (
        <div className="error-page">
            <h1 style={{ color: 'red' }}>Error</h1> {/* Set h1 color to red */}
            <p>{errorMessage}</p>
            <p style={{ marginTop: '20px' }}>
                <span>
                    Click <a href="" onClick={handleRedirectToLogin} style={{ color: 'blue', textDecoration: 'underline' }}>here</a> to go back to login.
                </span>
            </p>
        </div>
    );
};

export default ErrorPage;