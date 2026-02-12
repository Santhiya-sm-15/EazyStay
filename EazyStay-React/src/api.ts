import axios from "axios";
import { apiUrl } from "./config/environment";

const api = axios.create({
    baseURL: apiUrl,
    withCredentials: true
});

export default api;