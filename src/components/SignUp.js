import React, { useEffect } from 'react';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import useForm from '../hooks/useForm';
import { createAPIEndpoint, ENDPOINTS } from '../api';
import useStateContext from '../hooks/useStateContext';

const getFreshModel = () => ({
    name: '',
    email: '',
    password: ''
});

export default function SignUp() {
    const { context, setContext, resetContext } = useStateContext();
    const navigate = useNavigate();

    const {
        values,
        setValues,
        errors,
        setErrors,
        handleInputChange
    } = useForm(getFreshModel);

    const [successMessage, setSuccessMessage] = useState('');


       useEffect(() => {
           resetContext()
       }, [])

    const register = async (e) => {
        e.preventDefault();
        if (validate()) {
            try {
                // Prepare the first request model
                const participantModel = {
                    
                    Email: values.email,
                    Name: values.name,
                    Score: "",
                    TimeTaken: ""
                };

                // Prepare the second request model (example)
                const registerlModel = {
                    FullName:values.name,
                    Email: values.email,
                    Password: values.password
                };

                // Call the first API endpoint
                const participantResponse = await createAPIEndpoint(ENDPOINTS.registerParticipant)
                    .post(participantModel);

                // Call the second API endpoint
                const additionalResponse = await createAPIEndpoint(ENDPOINTS.registerUser)
                    .post(registerlModel); // Adjust this endpoint as per your API

                if (participantResponse.status === 200 && additionalResponse.status === 200) {
                    setContext({ participantId: participantResponse.data.participantId });
                    setSuccessMessage("User registered successfully."); // Set success message
                    setTimeout(() => navigate('/login'), 3000); // Auto-navigate to login after 3 seconds
                }
            } catch (err) {
                console.error(err);
                navigate("/error", { state: { error: "Failed to sign-up. Please try again later." } });

            }
        }
    };

    const validate = () => {
        let temp = {};
        temp.name = values.name ? "" : "This field is required.";
        temp.email = (/\S+@\S+\.\S+/).test(values.email) ? "" : "Email is not valid.";
        temp.password = values.password ? "" : "This field is required.";
        setErrors(temp);
        return Object.values(temp).every(x => x === "");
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
                <h3 style={{ color: '#fff' }}>Sign Up</h3>
                <form noValidate autoComplete="off" onSubmit={register}>
                    <div>
                        <input
                            type="text"
                            placeholder="Name"
                            name="name"
                            value={values.name}
                            onChange={handleInputChange}
                            style={{ marginBottom: '10px', width: '100%', padding: '10px' }}
                            required
                        />
                        {errors.name && <div style={{ color: 'red' }}>{errors.name}</div>}
                    </div>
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
                    <div style={{ marginTop: '16px' }}>
                        <button type="submit" style={{ width: '60%', padding: '8px' }}>
                            Register
                        </button>
                    </div>
                    <div style={{ marginTop: '16px' }}>
                    <button 
                    type="button" 
                    style={{ width: '60%', padding: '8px', marginTop: '10px' }} 
                    onClick={() => navigate('/login')} // Navigate to the login page
                >
                    Back To Login
                </button>
                    </div>
                    {successMessage && <div style={{ color: 'green', marginTop: '10px' }}>{successMessage}</div>}
                </form>
            </div>
        </div>
    );
}