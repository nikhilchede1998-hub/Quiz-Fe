/**
 * Test suite for SignUp component.
 *
 * Testing library and framework:
 * - Jest as the test runner
 * - React Testing Library (@testing-library/react) for rendering and user interactions
 * - @testing-library/jest-dom for extended matchers (if configured in project setupTests)
 *
 * These tests focus on scenarios touched by the component's logic:
 * - Validation of name, email, and password fields
 * - Successful registration path: both API calls succeed
 * - Partial/unsuccessful API responses (non-200 status) should not show success or navigate
 * - Error path: API throws -> navigate to /error with proper state
 * - Back To Login button navigates immediately
 * - resetContext called on mount
 *
 * Mocks:
 * - react-router's useNavigate
 * - ../hooks/useForm (provides controlled form state via React state)
 * - ../hooks/useStateContext
 * - ../api (createAPIEndpoint + ENDPOINTS)
 */

import React from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react';

// Mock useNavigate from react-router
const navigateMock = jest.fn();
jest.mock('react-router', () => {
  return {
    // Provide any other re-exports if needed in this project
    useNavigate: jest.fn(() => navigateMock),
  };
});

// Mock useForm hook to provide stateful values/handlers suitable for tests
jest.mock('../hooks/useForm', () => {
  const React = require('react');
  // emulate the real hook ergonomics using React state
  return {
    __esModule: true,
    default: (getFreshModel) => {
      const [values, setValues] = React.useState(
        typeof getFreshModel === 'function' ? getFreshModel() : { name: '', email: '', password: '' }
      );
      const [errors, setErrors] = React.useState({});
      const handleInputChange = (e) => {
        const { name, value } = e.target;
        setValues((prev) => ({ ...prev, [name]: value }));
      };
      return { values, setValues, errors, setErrors, handleInputChange };
    },
  };
});

// Mock useStateContext so we can assert reset and setContext usages
const resetContextMock = jest.fn();
const setContextMock = jest.fn();
jest.mock('../hooks/useStateContext', () => ({
  __esModule: true,
  default: () => ({
    context: {},
    setContext: setContextMock,
    resetContext: resetContextMock,
  }),
}));

// Mock API module
const registerParticipantHandlers = { post: jest.fn() };
const registerUserHandlers = { post: jest.fn() };

jest.mock('../api', () => {
  const handlers = {
    registerParticipant: { post: jest.fn() },
    registerUser: { post: jest.fn() },
  };
  return {
    __esModule: true,
    ENDPOINTS: {
      registerParticipant: 'registerParticipant',
      registerUser: 'registerUser',
    },
    // Route requests by endpoint to deterministically mocked handlers
    createAPIEndpoint: jest.fn((endpoint) => {
      return handlers[endpoint];
    }),
    // expose handlers for tests to control behavior
    __handlers: handlers,
  };
});

import SignUp from './SignUp';
import { __handlers as apiHandlers, ENDPOINTS, createAPIEndpoint } from '../api';

beforeEach(() => {
  jest.clearAllMocks();
  jest.useRealTimers();
  // Reset API mocks
  apiHandlers.registerParticipant.post.mockReset();
  apiHandlers.registerUser.post.mockReset();
});

describe('SignUp component', () => {
  test('calls resetContext on mount', () => {
    render(<SignUp />);
    expect(resetContextMock).toHaveBeenCalledTimes(1);
  });

  test('renders inputs and submit button', () => {
    render(<SignUp />);
    expect(screen.getByPlaceholderText(/Name/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/Email/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/Password/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Register/i })).toBeInTheDocument();
  });

  test('shows validation errors for empty fields on submit', async () => {
    render(<SignUp />);

    // Submit without entering any data
    fireEvent.click(screen.getByRole('button', { name: /Register/i }));

    // Errors should be set:
    // - name: "This field is required."
    // - email: "Email is not valid." (regex fails on empty string)
    // - password: "This field is required."
    expect(await screen.findByText('This field is required.')).toBeInTheDocument();
    expect(await screen.findByText('Email is not valid.')).toBeInTheDocument();

    // Password "This field is required." also visible
    const errorNodes = screen.getAllByText('This field is required.');
    expect(errorNodes.length).toBeGreaterThanOrEqual(2);
  });

  test('shows email invalid error for malformed email', async () => {
    render(<SignUp />);

    fireEvent.change(screen.getByPlaceholderText(/Name/i), { target: { name: 'name', value: 'Alice' } });
    fireEvent.change(screen.getByPlaceholderText(/Email/i), { target: { name: 'email', value: 'alice-at-example.com' } });
    fireEvent.change(screen.getByPlaceholderText(/Password/i), { target: { name: 'password', value: 'pass123' } });

    fireEvent.click(screen.getByRole('button', { name: /Register/i }));

    expect(await screen.findByText('Email is not valid.')).toBeInTheDocument();
  });

  test('successful registration: sets context, shows success, and navigates to login after delay', async () => {
    jest.useFakeTimers();
    render(<SignUp />);

    // Fill valid values
    fireEvent.change(screen.getByPlaceholderText(/Name/i), { target: { name: 'name', value: 'Alice' } });
    fireEvent.change(screen.getByPlaceholderText(/Email/i), { target: { name: 'email', value: 'alice@example.com' } });
    fireEvent.change(screen.getByPlaceholderText(/Password/i), { target: { name: 'password', value: 'pass123' } });

    // Mock API calls for success
    apiHandlers.registerParticipant.post.mockResolvedValue({
      status: 200,
      data: { participantId: 'pid-123' },
    });
    apiHandlers.registerUser.post.mockResolvedValue({
      status: 200,
    });

    // Ensure correct endpoints are used by mapping implementation
    // createAPIEndpoint called twice with respective endpoints
    fireEvent.click(screen.getByRole('button', { name: /Register/i }));

    // Wait for async resolution
    // React Testing Library recommendation: use act for timers
    // Flush microtasks first
    await act(async () => {});

    expect(createAPIEndpoint).toHaveBeenCalledWith(ENDPOINTS.registerParticipant);
    expect(createAPIEndpoint).toHaveBeenCalledWith(ENDPOINTS.registerUser);

    // setContext called with participantId
    expect(setContextMock).toHaveBeenCalledWith({ participantId: 'pid-123' });

    // Success message visible
    expect(screen.getByText('User registered successfully.')).toBeInTheDocument();

    // Navigate after 3 seconds
    expect(navigateMock).not.toHaveBeenCalledWith('/login');
    act(() => {
      jest.advanceTimersByTime(3000);
    });
    expect(navigateMock).toHaveBeenCalledWith('/login');
  });

  test('partial failure: one of the responses not 200 -> no success message and no login navigation', async () => {
    jest.useFakeTimers();
    render(<SignUp />);

    fireEvent.change(screen.getByPlaceholderText(/Name/i), { target: { name: 'name', value: 'Bob' } });
    fireEvent.change(screen.getByPlaceholderText(/Email/i), { target: { name: 'email', value: 'bob@example.com' } });
    fireEvent.change(screen.getByPlaceholderText(/Password/i), { target: { name: 'password', value: 'xYz!234' } });

    // Simulate participant success but user registration non-200
    apiHandlers.registerParticipant.post.mockResolvedValue({
      status: 200,
      data: { participantId: 'pid-999' },
    });
    apiHandlers.registerUser.post.mockResolvedValue({
      status: 500,
    });

    fireEvent.click(screen.getByRole('button', { name: /Register/i }));

    await act(async () => {});

    // No success message
    expect(screen.queryByText('User registered successfully.')).not.toBeInTheDocument();

    // No navigation to /login
    act(() => {
      jest.advanceTimersByTime(3000);
    });
    expect(navigateMock).not.toHaveBeenCalledWith('/login');

    // setContext should not be called because 'if' requires both 200
    expect(setContextMock).not.toHaveBeenCalled();
  });

  test('API throws -> navigates to /error with appropriate state', async () => {
    render(<SignUp />);

    fireEvent.change(screen.getByPlaceholderText(/Name/i), { target: { name: 'name', value: 'Eve' } });
    fireEvent.change(screen.getByPlaceholderText(/Email/i), { target: { name: 'email', value: 'eve@example.com' } });
    fireEvent.change(screen.getByPlaceholderText(/Password/i), { target: { name: 'password', value: 's3cr3t' } });

    // Make the first API call throw
    apiHandlers.registerParticipant.post.mockRejectedValue(new Error('Network error'));

    fireEvent.click(screen.getByRole('button', { name: /Register/i }));

    await act(async () => {});

    expect(navigateMock).toHaveBeenCalledWith('/error', { state: { error: 'Failed to sign-up. Please try again later.' } });
  });

  test('Back To Login button navigates immediately', () => {
    render(<SignUp />);
    fireEvent.click(screen.getByRole('button', { name: /Back To Login/i }));
    expect(navigateMock).toHaveBeenCalledWith('/login');
  });
});