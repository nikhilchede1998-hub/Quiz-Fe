import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './components/Login';
import Quiz from './components/Quiz';
import Result from './components/Result';
import Authenticate from './components/Authenticate';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import Signup from './components/SignUp';
import ErrorPage from './components/ErrorPage'; // Import the ErrorPage component

function App() {
    const [isAuthenticated, setIsAuthenticated] = useState(false);

    // Check local storage for token on initial render
    useEffect(() => {
        const token = localStorage.getItem('authToken');
        if (token) {
            setIsAuthenticated(true);
        }
    }, []);

    const handleLogin = () => {
        setIsAuthenticated(true);
    };

    const handleLogout = () => {
        localStorage.removeItem('authToken');
        localStorage.removeItem('userData');
        setIsAuthenticated(false);
    };

    return (
        <Router>
            <div>
                {/* If authenticated, show Navbar */}
                {isAuthenticated }

                <Routes>
                <Route path="/" element={<Navigate to="/login" replace />} /> {/* Redirect to login */}
                <Route path="/login" element={<Login />} />
                <Route 
                    path="/quiz" 
                    element={
                        <ProtectedRoute>
                            <Layout />
                        </ProtectedRoute>
                    }
                >
                    <Route path="" element={<Quiz />} /> {/* This is the nested route for Quiz */}
                </Route>
                <Route path="/result" element={<Result />} />
                <Route path="/authenticate" element={<Authenticate />} />
                <Route path="/signup" element={<Signup />} />
                <Route path="/error" element={<ErrorPage />} /> {/* Add the route for ErrorPage */}
            </Routes>
            </div>
        </Router>
    );
}

export default App;