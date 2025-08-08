import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { createAPIEndpoint, ENDPOINTS } from '../api';
import { getFormatedTime } from '../helper';
import useStateContext from '../hooks/useStateContext';
import Answer from './Answer';
import '../css/Result.css'; // Create a CSS file for styling
import '../css/Modal.css';

export default function Result() {
    const { context, setContext } = useStateContext();
    const [score, setScore] = useState(0);
    const [qnAnswers, setQnAnswers] = useState([]);
    const [showAlert, setShowAlert] = useState(false);
    const [isModalOpen, setModalOpen] = useState(false); // State to manage modal visibility
    const navigate = useNavigate();

    useEffect(() => {
        const ids = context.selectedOptions.map(x => x.qnId);
        createAPIEndpoint(ENDPOINTS.getAnswers)
            .post(ids)
            .then(res => {
                const qna = context.selectedOptions.map(x => ({
                    ...x,
                    ...(res.data.find(y => y.qnId === x.qnId))
                }));
                setQnAnswers(qna);
                calculateScore(qna);
            })
            .catch(err => {
              console.log(err);
              // Navigate to the error page with the error message
              navigate("/error", { state: { error: "Failed to fetch questions. Please try again later." } });
          });
    }, [context.selectedOptions, navigate]);

    const calculateScore = qna => {
        const tempScore = qna.reduce((acc, curr) => {
            return curr.answer === curr.selected ? acc + 1 : acc;
        }, 0);
        setScore(tempScore);
    };

    const restart = () => {
        setContext({
          timeTaken: 0,
            selectedOptions: []
        });
        navigate("/quiz");
    };

    const logout = async () => {
        try {
            await createAPIEndpoint(ENDPOINTS.logoutUser) // Adjust this endpoint for your logout API
                .post(); // Assuming the logout API is a POST request
            navigate("/login");
        } catch (error) {
            console.error("Logout failed:", error);
            navigate("/error", { state: { error: "Unable to logout. Please try again later." } });
        }
    };

    const submitScore = () => {
        createAPIEndpoint(ENDPOINTS.updateParticipant)
            .put(context.participantId, {
                participantId: context.participantId,
                score: score,
                timeTaken: context.timetaken
            })
            .then(res => {
                setShowAlert(true);
                setTimeout(() => {
                    setShowAlert(false);
                }, 4000);
            })
            .catch(err => {
                console.log(err);
                navigate("/error", { state: { error: "Unable to update the score of user. Please try again later." } });
            });
    };

    const confirmLogout = () => {
        logout();
        setModalOpen(false); // Close the modal after logout
    };

    const cancelLogout = () => {
        setModalOpen(false); // Just close the modal
    };

    // Function to open the modal
    const handleLogoutClick = () => {
        setModalOpen(true); // Open the modal
    };

    return (
        <div className="result-container">
            <button className="logoutres-button" onClick={handleLogoutClick}>
                Logout
            </button>
            <div className="result-card">
                <h2>Quiz Completed.....!</h2>
                <h3>YOUR SCORE</h3>
                <h4>
                    <span className="score">{score}</span>/5
                </h4>
                <h6>Took {getFormatedTime(context.timetaken) + ' mins'}</h6>
                <button className="submit-button" onClick={submitScore}>
                    Submit
                </button>
                <button className="retry-button" onClick={restart}>
                    Re-try
                </button>
                {showAlert && (
                    <div className="alert">
                        Score submitted for user.
                    </div>
                )}
            </div>
           
            <Answer qnAnswers={qnAnswers} />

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
        </div>
    );
}