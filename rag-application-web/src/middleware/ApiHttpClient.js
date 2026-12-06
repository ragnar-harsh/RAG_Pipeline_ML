import axios from 'axios';

const ApiHttpClient = axios.create({
  baseURL: import.meta.env.REACT_APP_API_URL || 'http://ragnar:8000',
  // Don't set a global Content-Type — see request interceptor below
});

// ---- Request interceptor ----
ApiHttpClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) config.headers.Authorization = `Bearer ${token}`;

    // Let the browser set the multipart boundary for FormData
    if (config.data instanceof FormData) {
      delete config.headers['Content-Type'];
    } else if (!config.headers['Content-Type']) {
      config.headers['Content-Type'] = 'application/json';
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ---- Response interceptor ----
ApiHttpClient.interceptors.response.use(
  (response) => response,
  (error) => {
    // Normalize so every consumer can rely on `error.userMessage`
    const data = error?.response?.data;
    error.userMessage =
      data?.detail ||
      data?.message ||
      (typeof data === 'string' ? data : null) ||
      error.message ||
      'Something went wrong';

    // Optional: global 401 handling (redirect to login, etc.)
    // if (error.response?.status === 401) { ... }

    return Promise.reject(error); // ✅ required
  }
);

export default ApiHttpClient;



// import axios from 'axios';

// const ApiHttpClient = axios.create({
//   baseURL: import.meta.env.REACT_APP_API_URL || 'http://ragnar:8000',
//   headers: {
//     'Content-Type': 'application/json',
//   },
// });

// ApiHttpClient.interceptors.request.use(
//   (config) => {
//     // Attach auth token if present
//     const token = localStorage.getItem('token');
//     if (token) {
//       config.headers.Authorization = `Bearer ${token}`;
//     }
//     return config;
//   },
//   (error) => Promise.reject(error)
// );

// ApiHttpClient.interceptors.response.use(
//   (response) => response,
//   (error) => {
//     // Return (not just create) the rejected promise so callers can catch it.
//     return Promise.reject(error);
//   }
// );

// export default ApiHttpClient;


