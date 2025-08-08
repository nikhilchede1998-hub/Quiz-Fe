import { createStore } from 'redux';

const initialState = {
    timeRemaining: 180,
    selectedOptions: [],
    timeTaken: 0,
};

const quizReducer = (state = initialState, action) => {
    switch (action.type) {
        case 'SET_TIME_REMAINING':
            return { ...state, timeRemaining: action.payload };
        case 'ADD_SELECTED_OPTION':
            return {
                ...state,
                selectedOptions: [...state.selectedOptions, action.payload],
            };
        case 'SET_TIME_TAKEN':
            return { ...state, timeTaken: action.payload };
        default:
            return state;
    }
};

const store = createStore(quizReducer);

export default store;