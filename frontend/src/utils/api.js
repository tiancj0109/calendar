import axios from 'axios';

const api = axios.create({
    baseURL: '/calendar-api',
});

export default api;
