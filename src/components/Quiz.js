import React, { useEffect, useState, useRef } from 'react';
import { createAPIEndpoint, ENDPOINTS } from '../api';
import useStateContext from '../hooks/useStateContext';
import { useNavigate } from 'react-router';
import { getFormatedTime } from '../helper';
import '../css/Quiz.css'; // Custom CSS file for styling
//Quiz Component
export default function Quiz() {
    const [qns, setQns] = useState([]);
    const [qnIndex, setQnIndex] = useState(0);
    const totalTime = 180; // Total time in seconds (3 minutes)
    const [timeRemaining, setTimeRemaining] = useState(totalTime); // Initialize with totalTime
    const [selectedOption, setSelectedOption] = useState(null);
    const { context, setContext } = useStateContext();
    const navigate = useNavigate();
    const timerRef = useRef(null); // Use useRef to store timer reference

    const startTimer = () => {
        // Ensure that we do not start another timer if one is already running
        if (timerRef.current) return;

        timerRef.current = setInterval(() => {
            setTimeRemaining(prev => {
                if (prev <= 0) {
                    clearInterval(timerRef.current); // Stop the timer when it reaches 0
                    return 0; // Ensure it doesn't go negative
                }
                return prev - 1; // Decrease the time by 1 second
            });
        }, 1000);
    };

    useEffect(() => {
        setContext({
            timeRemaining: totalTime,
            selectedOptions: []
        });

        createAPIEndpoint(ENDPOINTS.getQuestions)
            .fetch()
            .then(res => {
                console.log("Questions fetched:", res.data);
                setQns(res.data);
                startTimer(); // Start the timer after questions are fetched
            })
            .catch(err => {
                console.log(err);
                navigate("/error", { state: { error: "Unable to load the questions. Please try again later." } });
            });

        // Cleanup function to clear the interval on unmount
        return () => {
            clearInterval(timerRef.current); // Clear the timer reference
            timerRef.current = null; // Reset the timer reference
        };
    }, []); // Empty dependency array to only run on mount

    const updateAnswer = () => {
        if (selectedOption !== null) {
            const temp = [...context.selectedOptions];
            temp.push({
                qnId: qns[qnIndex].qnId,
                selected: selectedOption
            });
            setContext({ selectedOptions: [...temp] });
            setSelectedOption(null);
        }
    };

    const timeTaken = totalTime - timeRemaining;

    const handleNext = () => {
        updateAnswer();
        if (qnIndex < qns.length - 1) {
            setQnIndex(qnIndex + 1);
        } else {
            setContext({ timetaken: timeTaken });
            navigate("/result");
        }
    };

    const handlePrevious = () => {
        if (qnIndex > 0) {
            setQnIndex(qnIndex - 1);
            setSelectedOption(context.selectedOptions[qnIndex - 1]?.selected || null);
        }
    };

    return (
        <div className="quiz-card">
            {qns.length > 0 ? (
                <>
                    <span className="time-taken">Time Remaining: {getFormatedTime(timeRemaining)}</span>
                    <h2>Question {qnIndex + 1} of {qns.length}</h2>
                    <div className="progress-bar" style={{ width: `${(qnIndex + 1) * 100 / qns.length}%` }}></div>
                    <h3>{qns[qnIndex].qnInWords}</h3>
                    <ul>
                        {qns[qnIndex].options.map((item, idx) => (
                            <li key={idx} className="option">
                                <input
                                    type="radio"
                                    id={`option-${idx}`}
                                    name="options"
                                    value={idx}
                                    checked={selectedOption === idx}
                                    onChange={() => setSelectedOption(idx)}
                                />
                                <label htmlFor={`option-${idx}`} className="option-label">
                                    <strong>{String.fromCharCode(65 + idx) + " . "}</strong>{item}
                                </label>
                            </li>
                        ))}
                    </ul>
                    <div className="button-container">
                        <button className="nav-button" onClick={handlePrevious} disabled={qnIndex === 0}>Previous</button>
                        <button className="nav-button" onClick={handleNext}>Next</button>
                    </div>
                </>
            ) : (
                <p>Loading questions...</p>
            )}
        </div>
    );
}