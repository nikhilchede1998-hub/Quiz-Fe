import React, { useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import useStateContext from '../hooks/useStateContext';
import { createAPIEndpoint, ENDPOINTS } from '../api'; // Import your API functions
import '../css/Modal.css';

export default function Layout() {
    const { resetContext } = useStateContext();
    const navigate = useNavigate();
    console.log("Layout component rendered");

    const [isModalOpen, setModalOpen] = useState(false); // State to manage modal visibility

    const handleLogoutClick = () => {
        setModalOpen(true); // Open the modal
    };

    const logout = async () => {
        try {
            await createAPIEndpoint(ENDPOINTS.logoutUser) // Adjust this endpoint for your logout API
                .post(); // Assuming the logout API is a POST request
            navigate("/login");
        } catch (error) {
            console.error("Logout failed:", error);
            // Optionally handle error (e.g., show a message)
            navigate("/error", { state: { error: "Unable to access the login page. Please try again later." } });
        }
    };

    const confirmLogout = () => {
        logout();
        setModalOpen(false); // Close the modal after logout
    };

    const cancelLogout = () => {
        setModalOpen(false); // Just close the modal
    };

    return (
        <>
            <header className="app-header">
                <h1 className="app-title">Quiz App</h1>
                <button className="logout-button" onClick={handleLogoutClick}>
                    Logout
                </button>
            </header>
            <main className="app-container">
                <Outlet /> {/* This should render the Quiz component */}
            </main>

            {/* Confirmation Modal */}
            {isModalOpen && (
                <div className="modal">
                    <div className="modal-content">
                        <h2>Are you sure you want to logout?</h2>
                        <div className="modal-buttons">
                            <button onClick={confirmLogout}>Yes</button>
                            <button onClick={cancelLogout}>No</button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}