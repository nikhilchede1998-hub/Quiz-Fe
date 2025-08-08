// src/Unit Test/Answer.test.js
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import Answer from '../components/Answer'; // Adjust the import path as necessary
import useStateContext from '../hooks/useStateContext';

jest.mock('../hooks/useStateContext');

describe('Answer Component', () => {
    const mockAnswers = [
        {
            qnInWords: "What is the capital of France?",
            answer: 1,
            selected: 2,
            options: ["Paris", "London", "Berlin"],
        },
        {
            qnInWords: "What is 2 + 2?",
            answer: 2,
            selected: 2,
            options: ["3", "4", "5"],
        }
    ];

    beforeEach(() => {
        jest.clearAllMocks();
    });

    test('renders the component', () => {
        render(<Answer qnAnswers={mockAnswers} />);
        expect(screen.getByText("What is the capital of France?")).toBeInTheDocument();
        expect(screen.getByText("What is 2 + 2?")).toBeInTheDocument();
    });

    test('renders the correct icon for answers', () => {
        render(<Answer qnAnswers={mockAnswers} />);
        expect(screen.getAllByText(/✔/)[0]).toBeInTheDocument(); // Correct answer
        expect(screen.getAllByText(/✖/)[0]).toBeInTheDocument(); // Incorrect answer
    });

    test('renders the inside component when clicked', () => {
        render(<Answer qnAnswers={mockAnswers} />);
        const summary = screen.getByText("What is the capital of France?");
        fireEvent.click(summary);
        expect(screen.getByText("Paris")).toBeInTheDocument(); // should display options
        expect(screen.getByText("London")).toBeInTheDocument(); // should display options
        expect(screen.getByText("Berlin")).toBeInTheDocument(); // should display options
    });

    test('toggles the expanded state on click', () => {
        render(<Answer qnAnswers={mockAnswers} />);
        const summary = screen.getByText("What is the capital of France?");
        fireEvent.click(summary); // Expand
        expect(screen.getByText("Paris")).toBeInTheDocument();
        fireEvent.click(summary); // Collapse
        expect(screen.queryByText("Paris")).not.toBeInTheDocument(); // Ensure it is collapsed
    });
});