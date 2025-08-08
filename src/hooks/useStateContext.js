import React, { createContext, useContext, useState, useEffect } from 'react';

// Create a context for state management
export const StateContext = createContext();

// Function to initialize the context from localStorage or set default values
const getFreshContext = () => {
    const storedContext = localStorage.getItem('context');
    if (storedContext === null) {
        const defaultContext = {
            participantId: 0,
            timeTaken: 0,
            selectedOptions: []
        };
        localStorage.setItem('context', JSON.stringify(defaultContext));
        return defaultContext;
    }
    return JSON.parse(storedContext);
}

// Custom hook for using the state context
export default function useStateContext() {
    const { context, setContext } = useContext(StateContext);
    return {
        context,
        setContext: (obj) => setContext((prev) => ({ ...prev, ...obj })),
        resetContext: () => {
            localStorage.removeItem('context');
            setContext(getFreshContext());
        }
    };
}

// Context provider component
export function ContextProvider({ children }) {
    const [context, setContext] = useState(getFreshContext());

    useEffect(() => {
        localStorage.setItem('context', JSON.stringify(context));
    }, [context]);

    return (
        <StateContext.Provider value={{ context, setContext }}>
            {children}
        </StateContext.Provider>
    );
}