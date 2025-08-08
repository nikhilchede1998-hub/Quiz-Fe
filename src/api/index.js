import axios from 'axios'
//convert to require
export const BASE_URL = 'http://localhost:5041/';

export const ENDPOINTS = {
    registerParticipant: 'Participant/registerParticipant',
    getParticipants: 'Participant/getParticipants',
    getParticipant:'Participant/getParticipant',
    updateParticipant: 'Participant/updateResultParticipant',
    deleteParticipant: '/Participant/deleteParticipan',

    //For login endpoints
    loginUser:'auth/login',
    logoutUser:'auth/logout',
    registerUser:'auth/register',

    //For Questions and answers 
    getQuestions:'Question/getQuestions',
    getAnswers: 'Question/getanswers',
    getQuestion:'Question/getQuestion',
    deleteQuestion:'Question/deleteQuestion'

}

export const createAPIEndpoint = endpoint => {
    let url = BASE_URL + 'api/' + endpoint;

    const getAuthToken = () => {
        return localStorage.getItem("authToken"); // Retrieve the token from local storage
    };
    const axiosInstance = axios.create({
        baseURL: url,
        headers: {
            Authorization: `Bearer ${getAuthToken()}`, // Set the token in the Authorization header
        },
    });
    return {
        fetch: () => axiosInstance.get(),
        fetchById: (id) => axiosInstance.get(`/${id}`),
        post: (newRecord) => axiosInstance.post('', newRecord),
        put: (id, updatedRecord) => axiosInstance.put(`/${id}`, updatedRecord),
        delete: (id) => axiosInstance.delete(`/${id}`),
    };
};
// export const fetchAnswers = async (qnIds) => {
//     try {
//         const response = await axios.post(`${BASE_URL}api/${ENDPOINTS.getAnswers}`, null, {
//             params: { qnIds }
//         });
//         return response.data;
//     } catch (error) {
//         console.error("Error fetching answers:", error);
//         throw error; // Rethrow to handle it in the calling function if needed
//     }
// };