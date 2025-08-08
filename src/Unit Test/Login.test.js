// src/components/__tests__/Login.test.js

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Login from '../components/Login'; // Adjust the import path as necessary
import useForm from '../hooks/useForm';
import useStateContext from '../hooks/useStateContext';
import { createAPIEndpoint, ENDPOINTS } from '../api';

// Mock the custom hooks and API function
jest.mock('../hooks/useForm', () => jest.fn());
jest.mock('../hooks/useStateContext', () => ({
    __esModule: true,
    default: jest.fn(),
}));
jest.mock('../api', () => ({
    createAPIEndpoint: jest.fn(),
    ENDPOINTS: {
        loginUser: 'loginUser', // Mock the endpoint
    },
}));

const mockSetContext = jest.fn();
const mockResetContext = jest.fn();

describe('Login Component', () => {
    beforeEach(() => {
        useStateContext.mockReturnValue({
            setContext: mockSetContext,
            resetContext: mockResetContext,
        });

        useForm.mockReturnValue({
            values: { email: '', password: '' },
            setValues: jest.fn(),
            errors: {},
            setErrors: jest.fn(),
            handleInputChange: jest.fn(),
        });
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    test('renders the Login component', () => {
        render(
            <MemoryRouter>
                <Login />
            </MemoryRouter>
        );

        expect(screen.getByText(/Quiz App/i)).toBeInTheDocument();
        expect(screen.getByPlaceholderText(/Email/i)).toBeInTheDocument();
        expect(screen.getByPlaceholderText(/Password/i)).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /Login/i })).toBeInTheDocument();
    });

    test('displays error message for invalid credentials', async () => {
        createAPIEndpoint.mockReturnValue({
            post: jest.fn().mockRejectedValueOnce({ response: { status: 500 } }),
        });

        render(
            <MemoryRouter>
                <Login />
            </MemoryRouter>
        );

        fireEvent.change(screen.getByPlaceholderText(/Email/i), {
            target: { value: 'invalid@example.com' },
        });
        fireEvent.change(screen.getByPlaceholderText(/Password/i), {
            target: { value: 'wrongpassword' },
        });

        fireEvent.click(screen.getByRole('button', { name: /Login/i }));

        await waitFor(() => expect(screen.getByText(/Invalid user credentials. Please sign up./i)).toBeInTheDocument());
    });

    test('navigates to /quiz on successful login', async () => {
        createAPIEndpoint.mockReturnValue({
            post: jest.fn().mockResolvedValueOnce({
                status: 200,
                data: { participantId: '123', token: 'abc123' },
            }),
        });

        render(
            <MemoryRouter>
                <Login />
            </MemoryRouter>
        );

        fireEvent.change(screen.getByPlaceholderText(/Email/i), {
            target: { value: 'test@example.com' },
        });
        fireEvent.change(screen.getByPlaceholderText(/Password/i), {
            target: { value: 'password123' },
        });

        fireEvent.click(screen.getByRole('button', { name: /Login/i }));

        await waitFor(() => expect(mockSetContext).toHaveBeenCalledWith({ participantId: '123' }));
        expect(localStorage.getItem("authToken")).toBe("abc123");
    });

    test('displays loading spinner during login', async () => {
        createAPIEndpoint.mockReturnValue({
            post: jest.fn().mockImplementation(() => new Promise(() => {})), // Keep pending
        });

        render(
            <MemoryRouter>
                <Login />
            </MemoryRouter>
        );

        fireEvent.change(screen.getByPlaceholderText(/Email/i), {
            target: { value: 'test@example.com' },
        });
        fireEvent.change(screen.getByPlaceholderText(/Password/i), {
            target: { value: 'password123' },
        });

        fireEvent.click(screen.getByRole('button', { name: /Login/i }));

        expect(screen.getByRole('alert')).toBeInTheDocument(); // Check for loading spinner
    });
});