import axios from 'axios';
import { toast } from 'sonner';

const ApiHttpClient = axios.create({
    baseURL: import.meta.env.REACT_APP_API_URL || "http://ragnar:8000",
    headers: {
        "Content-Type": "application/json",
    }
});

ApiHttpClient.interceptors.request.use(
    (config) => {

        

        return config;
    },
    (error) => Promise.reject(error)

);

ApiHttpClient.interceptors.response.use(

    function (response) { return response },
    function (error) {



        Promise.reject(error);
    }
);



export default ApiHttpClient;


