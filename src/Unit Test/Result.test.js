// src/components/__tests__/Result.test.js

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Result from '../components/Result'; // Adjust the import path as necessary
import useStateContext from '../hooks/useStateContext';
import { createAPIEndpoint, ENDPOINTS } from '../api';

// Mock the API and hooks
jest.mock('../api', () => ({
    createAPIEndpoint: jest.fn(),
    ENDPOINTS: {
        getAnswers: 'getAnswers',
        logoutUser: 'logoutUser',
        updateParticipant: 'updateParticipant'
    },
}));

jest.mock('../hooks/useStateContext', () => ({
    __esModule: true,
    default: jest.fn(),
}));

const mockSetContext = jest.fn();

describe('Result Component', () => {
    beforeEach(() => {
        useStateContext.mockReturnValue({
            context: {
                selectedOptions: [{ qnId: 1, answer: 'A', selected: 'A' }, { qnId: 2, answer: 'B', selected: 'C' }],
                participantId: '123',
                timetaken: 300,
            },
            setContext: mockSetContext,
        });

        createAPIEndpoint.mockReturnValue({
            post: jest.fn(),
            put: jest.fn(),
        });
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    test('renders the Result component', () => {
        render(
            <MemoryRouter>
                <Result />
            </MemoryRouter>
        );

        expect(screen.getByText(/Quiz Completed.....!/i)).toBeInTheDocument();
        expect(screen.getByText(/YOUR SCORE/i)).toBeInTheDocument();
        expect(screen.getByText(/0\/5/i)).toBeInTheDocument(); // Initial score is 0
        expect(screen.getByText(/Took 5 mins/i)).toBeInTheDocument(); // Assuming 300 seconds = 5 mins
    });

    test('calculates score and displays it', async () => {
        createAPIEndpoint.mockReturnValueOnce({
            post: jest.fn().mockResolvedValueOnce({
                data: [{ qnId: 1, answer: 'A' }, { qnId: 2, answer: 'B' }],
            }),
        });

        render(
            <MemoryRouter>
                <Result />
            </MemoryRouter>
        );

        await waitFor(() => expect(createAPIEndpoint).toHaveBeenCalledWith(ENDPOINTS.getAnswers));
        
        expect(screen.getByText(/YOUR SCORE/i)).toBeInTheDocument();
        expect(screen.getByText(/1\/5/i)).toBeInTheDocument(); // Score should be 1
    });

    test('retries and resets context', () => {
        render(
            <MemoryRouter>
                <Result />
            </MemoryRouter>
        );

        fireEvent.click(screen.getByRole('button', { name: /Re-try/i }));
        
        expect(mockSetContext).toHaveBeenCalledWith({
            timeTaken: 0,
            selectedOptions: []
        });
    });

    test('logs out and navigates to login', async () => {
        createAPIEndpoint.mockReturnValueOnce({
            post: jest.fn().mockResolvedValueOnce({}), // Mock successful logout response
        });

        const { container } = render(
            <MemoryRouter>
                <Result />
            </MemoryRouter>
        );

        fireEvent.click(screen.getByRole('button', { name: /Logout/i }));

        await waitFor(() => expect(createAPIEndpoint).toHaveBeenCalledWith(ENDPOINTS.logoutUser));
    });

    test('submits score and shows alert', async () => {
        createAPIEndpoint.mockReturnValueOnce({
            put: jest.fn().mockResolvedValueOnce({}), // Mock successful score submission
        });

        render(
            <MemoryRouter>
                <Result />
            </MemoryRouter>
        );

        fireEvent.click(screen.getByRole('button', { name: /Submit/i }));

        await waitFor(() => expect(createAPIEndpoint).toHaveBeenCalledWith(ENDPOINTS.updateParticipant));
        expect(screen.getByText(/Score submitted for user./i)).toBeInTheDocument();
    });

    test('handles error on score submission', async () => {
        createAPIEndpoint.mockReturnValueOnce({
            put: jest.fn().mockRejectedValueOnce(new Error("Error")), // Mock error response
        });

        render(
            <MemoryRouter>
                <Result />
            </MemoryRouter>
        );

        fireEvent.click(screen.getByRole('button', { name: /Submit/i }));

        await waitFor(() => expect(createAPIEndpoint).toHaveBeenCalledWith(ENDPOINTS.updateParticipant));
        // Assuming you handle navigation on error within the catch block
    });
});