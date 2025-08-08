import React, { useState } from 'react';
import { BASE_URL } from '../api';
import '../css/Answer.css';

export default function Answer({ qnAnswers }) {
    const [expanded, setExpanded] = useState(false);

    const handleChange = (index) => {
        setExpanded(expanded === index ? false : index);
    };

    const markCorrectOrNot = (qna, idx) => {
        if ([qna.answer, qna.selected].includes(idx)) {
            return qna.answer === idx ? 'correct' : 'incorrect';
        }
        return '';
    };

    return (
        <div className="answer-container">
            {qnAnswers.map((item, index) => (
                <div key={index} className="accordion">
                    <div
                        className={`accordion-summary ${markCorrectOrNot(item, item.selected)}`}
                        onClick={() => handleChange(index)}
                    >
                        <span>{item.qnInWords}</span>
                        <span className="expand-icon">
                            {expanded === index ? '' : ''}
                        </span>
                        {/* Display check or cross based on answer correctness */}
                        {markCorrectOrNot(item, item.selected) === 'correct' && (
                            <span className="icon correct">&#10004;</span> // Check mark
                        )}
                        {markCorrectOrNot(item, item.selected) === 'incorrect' && (
                            <span className="icon incorrect">&#10008;</span> // Cross mark
                        )}
                    </div>
                    {expanded === index && (
                        <div className="accordion-details">
                       
                            <ul>
                                {item.options.map((option, i) => (
                                    <li key={i} className={markCorrectOrNot(item, i)}>
                                        <strong>{String.fromCharCode(65 + i) + ". "}</strong>
                                        {option}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>
            ))}
        </div>
    );
}