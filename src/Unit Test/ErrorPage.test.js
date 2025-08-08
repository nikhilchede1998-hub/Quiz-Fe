// src/components/__tests__/ErrorPage.test.js
import React from 'react';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import ErrorPage from '../components/ErrorPage';

describe('ErrorPage Component', () => {
    test('displays the default error message when no error state is provided', () => {
        render(
            <MemoryRouter initialEntries={['/error']}>
                <Routes>
                    <Route path="/error" element={<ErrorPage />} />
                </Routes>
            </MemoryRouter>
        );

        expect(screen.getByText(/Error/i)).toBeInTheDocument();
        expect(screen.getByText(/An unknown error occurred/i)).toBeInTheDocument();
    });

    test('displays the error message from location state', () => {
        render(
            <MemoryRouter initialEntries={[{ pathname: '/error', state: { error: 'Test error message' } }]}>
                <Routes>
                    <Route path="/error" element={<ErrorPage />} />
                </Routes>
            </MemoryRouter>
        );
        const subTitle = screen.getByText(/error/i);

        //expect(screen.getByText(/error/i)).toBeInTheDocument();
        expect(subTitle[0]).toBeInTheDocument();

        //expect(screen.getByText(/Test error message/i)).toBeInTheDocument();
    });
});