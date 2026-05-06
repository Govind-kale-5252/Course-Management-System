import axios from 'axios'
import { toast } from 'react-toastify'

const API_BASE_URL = 'http://localhost:8080'

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: { 
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  },
  withCredentials: false
})

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.code === 'ERR_NETWORK') {
      toast.error('Cannot connect to server. Make sure backend is running on port 8080')
    } else if (error.response?.status === 401) {
      toast.error('Unauthorized: Please login again')
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      localStorage.removeItem('isLoggedIn')
      window.location.href = '/'
    }
    return Promise.reject(error)
  }
)

export const apiMethods = {
  get: async (endpoint, config = {}) => {
    const response = await api.get(endpoint, config)
    return response.data
  },
  post: async (endpoint, data = {}, config = {}) => {
    const response = await api.post(endpoint, data, config)
    return response.data
  },
  put: async (endpoint, data = {}, config = {}) => {
    const response = await api.put(endpoint, data, config)
    return response.data
  },
  delete: async (endpoint, config = {}) => {
    const response = await api.delete(endpoint, config)
    return response.data
  }
}

export default api