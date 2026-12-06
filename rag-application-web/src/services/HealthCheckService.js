import ApiHttpClient from "../middleware/ApiHttpClient";



const HealthCheckService = {

    HealthCheck: () => ApiHttpClient.get('/api/v1/health'),
    Test: () => ApiHttpClient.get('/api/v1/health'),


}

export default HealthCheckService;
