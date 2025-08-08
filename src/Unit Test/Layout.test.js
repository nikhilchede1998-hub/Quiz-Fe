// src/components/__tests__/Layout.test.js

import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Layout from '../components/Layout'; // Adjust the import path as necessary
import useStateContext from '../hooks/useStateContext';
import { createAPIEndpoint, ENDPOINTS } from '../api';

// Mock the custom hooks and API function
jest.mock('../hooks/useStateContext', () => ({
    __esModule: true,
    default: jest.fn(),
}));

jest.mock('../api', () => ({
    createAPIEndpoint: jest.fn(),
    ENDPOINTS: {
        logoutUser: 'logoutUser', // Mock the endpoint
    },
}));
jest.setTimeout(30000); // Set timeout to 30 seconds
// Mock the useNavigate hook
jest.mock('react-router-dom', () => ({
    ...jest.requireActual('react-router-dom'),
    useNavigate: jest.fn(),
}));

const mockResetContext = jest.fn();

describe('Layout Component', () => {
    beforeEach(() => {
        jest.clearAllMocks(); // Clear mocks before each test
        useStateContext.mockReturnValue({ resetContext: mockResetContext });
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    test('renders the Layout component with header and logout button', () => {
        render(
            <MemoryRouter>
                <Layout />
            </MemoryRouter>
        );

        expect(screen.getByText(/Quiz App/i)).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /logout/i })).toBeInTheDocument();
    });

    test('navigates to login on successful logout', async () => {
        createAPIEndpoint.mockReturnValue({
            post: jest.fn().mockResolvedValueOnce({}), // Mock a successful response
        });

        const navigate = require('react-router-dom').useNavigate();

        render(
            <MemoryRouter>
                <Layout />
            </MemoryRouter>
        );

        const logoutButton = screen.getByRole('button', { name: /logout/i });
        fireEvent.click(logoutButton);

        expect(createAPIEndpoint).toHaveBeenCalledWith(ENDPOINTS.logoutUser);
        expect(navigate).toHaveBeenCalledWith("/login");
    });

    test('navigates to error page on logout failure', async () => {
        createAPIEndpoint.mockReturnValue({
            post: jest.fn().mockRejectedValueOnce(new Error("Logout failed")), // Mock a failed response
        });

        const navigate = require('react-router-dom').useNavigate();

        render(
            <MemoryRouter>
                <Layout />
            </MemoryRouter>
        );

        const logoutButton = screen.getByRole('button', { name: /logout/i });
        fireEvent.click(logoutButton);

        expect(createAPIEndpoint).toHaveBeenCalledWith(ENDPOINTS.logoutUser);
        expect(navigate).toHaveBeenCalledWith("/error", { state: { error: "Unable to access the login page. Please try again later." } });
    });
});