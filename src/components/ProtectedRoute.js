import React from 'react';
import { Navigate } from 'react-router-dom';
import useStateContext from '../hooks/useStateContext';

const ProtectedRoute = ({ children }) => {
    const { context } = useStateContext();
    console.log("Participant ID in ProtectedRoute:", context.participantId);

    // Log the children being passed

    // Check if participantId exists
    return context.participantId ? (
        children
    ) : (
        <Navigate to="/login" />
    );
};

export default ProtectedRoute;