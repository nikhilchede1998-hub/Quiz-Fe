import React, { useEffect } from 'react';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import useForm from '../hooks/useForm';
import { createAPIEndpoint, ENDPOINTS } from '../api';
import useStateContext from '../hooks/useStateContext';
import ClipLoader from 'react-spinners/ClipLoader'; // Import the spinner component

const getFreshModel = () => ({
    email: '',
    password: ''
});

export default function Login() {
    const { context, setContext, resetContext } = useStateContext();
    const navigate = useNavigate();

    const {
        values,
        setValues,
        errors,
        setErrors,
        handleInputChange
    } = useForm(getFreshModel);

    const [serverError, setServerError] = useState('');
    const [loading, setLoading] = useState(false); // State for loading indicator

    useEffect(() => {
        resetContext()
    }, [])

    const login = (e) => {
        e.preventDefault();
        if (validate()) {
            // Prepare the request model
            const loginModel = {
                Email: values.email,
                Password: values.password
            };

            setLoading(true); // Show loader when login request is initiated
            
            createAPIEndpoint(ENDPOINTS.loginUser)
                .post(loginModel)
                .then(res => {
                    setLoading(false); // Hide loader when response is received
                    if (res.status === 200) {
                        setContext({ participantId: res.data.participantId });
                        const token = res.data.token;
                        localStorage.setItem("authToken", token);
                        navigate('/quiz');
                    }
                })
                .catch(err => {
                    setLoading(false); // Hide loader on error
                    if (err.response && err.response.status === 500) {
                        setServerError('Invalid user credentials. Please sign up.');
                    } else {
                        console.error(err);
                    }
                });
        }
    };

    const validate = () => {
        let temp = {};
        temp.email = (/\S+@\S+\.\S+/).test(values.email) ? "" : "Email is not valid.";
        temp.password = values.password ? "" : "This field is required.";
        setErrors(temp);
        return Object.values(temp).every(x => x === "");
    };

    const headingStyle = {
        color: 'white',
        fontSize: '24px',
        margin: '20px 0',
        textAlign: 'center',
        fontSize: '3rem'
    };

    return (
        <div style={{ 
            display: 'flex', 
            justifyContent: 'center', 
            alignItems: 'center', 
            height: '100vh', 
            backgroundColor: '#000' 
        }}>
            <div style={{ 
                backgroundColor: '#404040', 
                padding: '40px', 
                borderRadius: '8px', 
                boxShadow: '0 4px 8px rgba(0, 0, 0, 0.2)', 
                width: '300px', 
                textAlign: 'center' 
            }}>
                <h1 style={headingStyle}>Quiz App</h1>
                <form noValidate autoComplete="off" onSubmit={login}>
                    <div>
                        <input
                            type="email"
                            placeholder="Email"
                            name="email"
                            value={values.email}
                            onChange={handleInputChange}
                            style={{ marginBottom: '10px', width: '100%', padding: '10px' }}
                            required
                        />
                        {errors.email && <div style={{ color: 'red' }}>{errors.email}</div>}
                    </div>
                    <div>
                        <input
                            type="password"
                            placeholder="Password"
                            name="password"
                            value={values.password}
                            onChange={handleInputChange}
                            style={{ marginBottom: '10px', width: '100%', padding: '10px' }}
                            required
                        />
                        {errors.password && <div style={{ color: 'red' }}>{errors.password}</div>}
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '16px' }}>
                        <button type="submit" style={{ flex: 1, marginRight: '8px', padding: '8px' }}>
                            Login
                        </button>
                        <button 
                            type="button" 
                            style={{ flex: 1, marginLeft: '8px', padding: '8px' }} 
                            onClick={() => navigate('/signup')}
                        >
                            Sign Up
                        </button>
                    </div>
                    {serverError && <div style={{ color: 'red', marginTop: '10px' }}>{serverError}</div>}
                </form>
                {/* Loader Spinner */}
                {loading && (
                    <div style={{ marginTop: '20px' }}>
                        <ClipLoader size={35} color={"#ffffff"} loading={loading} />
                    </div>
                )}
            </div>
        </div>
    );
}