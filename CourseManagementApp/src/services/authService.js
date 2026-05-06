import { apiMethods } from './api'
import { getAllRoles } from './roleService'
import { getAllDepartments } from './departmentService'

const AUTH_ENDPOINTS = {
  LOGIN: '/auth/login',
  REGISTER: '/auth/register'
}

export const login = async (loginData) => {
  if (!loginData?.email?.trim()) throw new Error('Email is required')
  if (!loginData?.password?.trim()) throw new Error('Password is required')
  return await apiMethods.post(AUTH_ENDPOINTS.LOGIN, loginData)
}

export const register = async (userData) => {
  const errors = []
  if (!userData?.name?.trim()) errors.push('Name is required')
  if (!userData?.email?.trim()) errors.push('Email is required')
  if (!userData?.password?.trim()) errors.push('Password is required')
  if (!userData?.dateOfBirth?.trim()) errors.push('Date of birth is required')
  if (!userData?.gender?.trim()) errors.push('Gender is required')
  if (!userData?.mobile?.trim()) errors.push('Mobile is required')
  if (!userData?.location?.trim()) errors.push('Location is required')
  if (!userData?.status?.trim()) errors.push('Status is required')
  if (!userData?.roleId) errors.push('Role is required')
  if (!userData?.deptId) errors.push('Department is required')
  
  if (errors.length > 0) throw new Error(errors[0])
  return await apiMethods.post(AUTH_ENDPOINTS.REGISTER, userData)
}

export const logout = () => {
  localStorage.removeItem('token')
  localStorage.removeItem('user')
  localStorage.removeItem('isLoggedIn')
}

export const getCurrentUser = () => {
  try {
    const userStr = localStorage.getItem('user')
    return userStr ? JSON.parse(userStr) : null
  } catch {
    return null
  }
}

export const isAuthenticated = () => {
  const token = localStorage.getItem('token')
  const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true'
  return !!token && isLoggedIn
}

export const getToken = () => {
  const token = localStorage.getItem('token')
  return token && token !== 'undefined' && token !== 'null' ? token : null
}

export const getRoles = async () => {
  try {
    const roles = await getAllRoles()
    return Array.isArray(roles) ? roles : []
  } catch {
    return []
  }
}

export const getDepartments = async () => {
  try {
    const departments = await getAllDepartments()
    return Array.isArray(departments) ? departments : []
  } catch {
    return []
  }
}

export const getRegistrationOptions = async () => {
  try {
    const [roles, departments] = await Promise.all([
      getRoles(),
      getDepartments()
    ])
    return {
      success: true,
      roles: roles || [],
      departments: departments || [],
      rolesCount: roles?.length || 0,
      departmentsCount: departments?.length || 0
    }
  } catch (error) {
    return {
      success: false,
      roles: [],
      departments: [],
      rolesCount: 0,
      departmentsCount: 0,
      error: error.message
    }
  }
}

export const testBackend = async () => {
  try {
    const response = await fetch('http://localhost:8080/role/all', {
      method: 'GET',
      headers: { 
        'Accept': 'application/json',
        'Content-Type': 'application/json'
      }
    })
    const data = await response.json()
    return {
      connected: response.ok,
      status: response.status,
      data: Array.isArray(data) ? data : null
    }
  } catch (error) {
    return {
      connected: false,
      error: error.message
    }
  }
}