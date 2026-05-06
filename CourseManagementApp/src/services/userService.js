import { apiMethods } from './api'

const USER_ENDPOINTS = {
  BASE: '/user',
  ADD: '/user/add',
  ALL: '/user/all',
  SEARCH: '/user/search',
  TEACHERS: '/user/teachers',
  STUDENTS: '/user/students',
  // ✅ WORKING PAGINATION ENDPOINT (Confirmed in Postman)
  PAGED: '/user/paged',
  BY_ROLE: (roleId) => `/user/role/${roleId}`
}

export const userService = {
  // ============= ORIGINAL METHODS =============
  getAllUsers: async () => {
    try {
      const response = await apiMethods.get(USER_ENDPOINTS.ALL)
      return Array.isArray(response) ? response : 
             response?.data ? response.data : 
             response?.content ? response.content : []
    } catch {
      return []
    }
  },

  getAllTeachers: async () => {
    try {
      const response = await apiMethods.get(USER_ENDPOINTS.TEACHERS)
      return Array.isArray(response) ? response : 
             response?.data ? response.data : 
             response?.content ? response.content : []
    } catch {
      return []
    }
  },

  getAllStudents: async () => {
    try {
      const response = await apiMethods.get(USER_ENDPOINTS.STUDENTS)
      return Array.isArray(response) ? response : 
             response?.data ? response.data : 
             response?.content ? response.content : []
    } catch {
      return []
    }
  },

  getUserById: async (userId) => {
    try {
      return await apiMethods.get(`${USER_ENDPOINTS.BASE}/${userId}`)
    } catch (error) {
      throw error
    }
  },

  createUser: async (userData) => {
    if (!userData?.name?.trim()) throw new Error('Name is required')
    if (!userData?.email?.trim()) throw new Error('Email is required')
    if (!userData?.password?.trim()) throw new Error('Password is required')
    if (!userData?.dateOfBirth?.trim()) throw new Error('Date of birth is required')
    if (!userData?.gender?.trim()) throw new Error('Gender is required')
    if (!userData?.mobile?.trim()) throw new Error('Mobile is required')
    if (!userData?.location?.trim()) throw new Error('Location is required')
    if (!userData?.status?.trim()) throw new Error('Status is required')
    if (!userData?.roleId) throw new Error('Role is required')
    if (!userData?.deptId) throw new Error('Department is required')

    return await apiMethods.post(USER_ENDPOINTS.ADD, userData)
  },

  updateUser: async (userId, userData) => {
    try {
      return await apiMethods.put(`${USER_ENDPOINTS.BASE}/${userId}`, userData)
    } catch (error) {
      throw error
    }
  },

  deleteUser: async (userId) => {
    try {
      return await apiMethods.delete(`${USER_ENDPOINTS.BASE}/${userId}`)
    } catch (error) {
      throw error
    }
  },

  searchUser: async (email, mobile) => {
    try {
      const params = new URLSearchParams()
      if (email) params.append('email', email)
      if (mobile) params.append('mobile', mobile)
      
      const response = await apiMethods.get(`${USER_ENDPOINTS.SEARCH}?${params}`)
      // searchUser returns a single user object, not an array
      return response
    } catch {
      return null
    }
  },

  // ✅ ============= WORKING PAGINATION METHODS =============
  
  // 1. Get users with pagination - USES /user/paged ✅
  getUsersPaginated: async (page = 0, size = 10, sortBy = 'name', sortDir = 'ASC') => {
    console.log(`🔄 Fetching users - Page ${page}, Size ${size}, Sort: ${sortBy} ${sortDir}`)
    try {
      const response = await apiMethods.get(USER_ENDPOINTS.PAGED, {
        params: { page, size, sortBy, sortDir }
      })
      
      return {
        content: response?.content || [],
        totalPages: response?.totalPages || 0,
        totalElements: response?.totalElements || 0,
        pageNumber: response?.pageNumber || page,
        pageSize: response?.pageSize || size,
        first: response?.first || page === 0,
        last: response?.last || false,
        empty: response?.content?.length === 0
      }
    } catch (error) {
      console.error('❌ Error fetching paginated users:', error)
      return {
        content: [],
        totalPages: 0,
        totalElements: 0,
        pageNumber: page,
        pageSize: size,
        first: true,
        last: true,
        empty: true
      }
    }
  },

  // 2. Get users by role with pagination
  getUsersByRole: async (roleId, page = 0, size = 10, sortBy = 'name', sortDir = 'ASC') => {
    console.log(`🔄 Fetching users by role ${roleId} - Page ${page}, Size ${size}`)
    try {
      const response = await apiMethods.get(USER_ENDPOINTS.BY_ROLE(roleId), {
        params: { page, size, sortBy, sortDir }
      })
      return {
        content: response?.content || [],
        totalPages: response?.totalPages || 0,
        totalElements: response?.totalElements || 0,
        pageNumber: response?.pageNumber || page,
        pageSize: response?.pageSize || size
      }
    } catch (error) {
      console.error(`❌ Error fetching users by role:`, error)
      return {
        content: [],
        totalPages: 0,
        totalElements: 0,
        pageNumber: page,
        pageSize: size
      }
    }
  },

  // 3. Get teachers with pagination
  getTeachersPaginated: async (page = 0, size = 10, sortBy = 'name', sortDir = 'ASC') => {
    return userService.getUsersByRole(2, page, size, sortBy, sortDir)
  },

  // 4. Get students with pagination
  getStudentsPaginated: async (page = 0, size = 10, sortBy = 'name', sortDir = 'ASC') => {
    return userService.getUsersByRole(3, page, size, sortBy, sortDir)
  },

  // ✅ FIXED: Search users using /user/paged with client-side filtering
  searchUsersPaginated: async (keyword, page = 0, size = 10) => {
    console.log(`🔄 Searching users: "${keyword}" - Page ${page}, Size ${size}`)
    try {
      // First get all paginated users (first page)
      const response = await userService.getUsersPaginated(page, 100, 'name', 'ASC')
      
      // Filter results by keyword
      let filteredContent = response.content || []
      
      if (keyword && keyword !== 'all') {
        const term = keyword.toLowerCase()
        filteredContent = filteredContent.filter(user => 
          (user.name && user.name.toLowerCase().includes(term)) ||
          (user.email && user.email.toLowerCase().includes(term)) ||
          (user.mobile && user.mobile.includes(term))
        )
      }
      
      // Apply pagination to filtered results
      const startIndex = page * size
      const paginatedContent = filteredContent.slice(startIndex, startIndex + size)
      
      return {
        content: paginatedContent,
        totalPages: Math.ceil(filteredContent.length / size) || 1,
        totalElements: filteredContent.length,
        pageNumber: page,
        pageSize: size
      }
    } catch (error) {
      console.error('❌ Error searching users:', error)
      return {
        content: [],
        totalPages: 0,
        totalElements: 0,
        pageNumber: page,
        pageSize: size
      }
    }
  },

  // ✅ NEW: Search users with filters (for advanced search)
  searchUsersWithFilters: async (filters = {}, page = 0, size = 10) => {
    console.log(`🔄 Searching users with filters:`, filters)
    try {
      const response = await userService.getUsersPaginated(page, 100, 'name', 'ASC')
      
      let filteredContent = response.content || []
      
      // Apply all filters
      if (filters.name) {
        const term = filters.name.toLowerCase()
        filteredContent = filteredContent.filter(user => 
          user.name && user.name.toLowerCase().includes(term)
        )
      }
      
      if (filters.email) {
        const term = filters.email.toLowerCase()
        filteredContent = filteredContent.filter(user => 
          user.email && user.email.toLowerCase().includes(term)
        )
      }
      
      if (filters.mobile) {
        filteredContent = filteredContent.filter(user => 
          user.mobile && user.mobile.includes(filters.mobile)
        )
      }
      
      if (filters.roleId) {
        filteredContent = filteredContent.filter(user => 
          user.roleId && user.roleId.toString() === filters.roleId.toString()
        )
      }
      
      if (filters.deptId) {
        filteredContent = filteredContent.filter(user => 
          user.deptId && user.deptId.toString() === filters.deptId.toString()
        )
      }
      
      if (filters.status) {
        filteredContent = filteredContent.filter(user => 
          user.status === filters.status
        )
      }
      
      // Apply pagination
      const startIndex = page * size
      const paginatedContent = filteredContent.slice(startIndex, startIndex + size)
      
      return {
        content: paginatedContent,
        totalPages: Math.ceil(filteredContent.length / size) || 1,
        totalElements: filteredContent.length,
        pageNumber: page,
        pageSize: size
      }
    } catch (error) {
      console.error('❌ Error searching users with filters:', error)
      return {
        content: [],
        totalPages: 0,
        totalElements: 0,
        pageNumber: page,
        pageSize: size
      }
    }
  }
}

// ============= EXPORTS =============
export const getAllUsers = userService.getAllUsers
export const getAllTeachers = userService.getAllTeachers
export const getAllStudents = userService.getAllStudents
export const getUserById = userService.getUserById
export const createUser = userService.createUser
export const updateUser = userService.updateUser
export const deleteUser = userService.deleteUser
export const searchUser = userService.searchUser
export const getUsersPaginated = userService.getUsersPaginated
export const getUsersByRole = userService.getUsersByRole
export const getTeachersPaginated = userService.getTeachersPaginated
export const getStudentsPaginated = userService.getStudentsPaginated
export const searchUsersPaginated = userService.searchUsersPaginated
export const searchUsersWithFilters = userService.searchUsersWithFilters

export default userService