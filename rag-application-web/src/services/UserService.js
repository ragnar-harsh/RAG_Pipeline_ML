import ApiHttpClient from "../middleware/ApiHttpClient";

export const UserService = {
  // Get all Users
  getAllUsers: () => ApiHttpClient.get('/api/v1/users'),
  
  // Get single User by ID
  getUserById: (id) => ApiHttpClient.get(`/api/v1/users/${id}`),
  
  // Create new User
  createUser: (UserData) => ApiHttpClient.post('/api/v1/users', UserData),
  
  // Update User
  updateUser: (id, UserData) => ApiHttpClient.put(`/api/v1/users/${id}`, UserData),
  
  // Delete User
  deleteUser: (id) => ApiHttpClient.delete(`/api/v1/users/${id}`),
};