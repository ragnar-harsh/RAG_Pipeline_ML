import ApiHttpClient from "../middleware/ApiHttpClient";



const HealthCheckService = {

    HealthCheck: () => ApiHttpClient.get('/api/health'),
    Test: () => ApiHttpClient.get('/api/test'),


}

export default HealthCheckService;
