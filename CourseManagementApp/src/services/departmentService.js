import { apiMethods } from './api'

const ENDPOINTS = {
  // ✅ ONLY USE WORKING ENDPOINTS
  ALL: '/department/all',        // Working - returns all departments
  BY_ID: (id) => `/department/${id}`, // Working
  ADD: '/department/add',       // Working
  PAGED: '/department/paged'    // Working - paginated departments
}

export const departmentService = {
  // ✅ Get all departments - NO PAGINATION (for registration form)
  getAllDepartments: async () => {
    console.log('🔄 Fetching ALL departments from /department/all...')
    try {
      const response = await apiMethods.get(ENDPOINTS.ALL)
      
      // Handle response format
      if (Array.isArray(response)) {
        console.log(`✅ Got ${response.length} departments`)
        return response
      }
      if (response?.data && Array.isArray(response.data)) {
        return response.data
      }
      if (response?.content && Array.isArray(response.content)) {
        return response.content
      }
      return []
    } catch (error) {
      console.error('❌ Error fetching departments:', error)
      return []
    }
  },

  // ✅ Get department by ID
  getDepartmentById: async (deptId) => {
    try {
      return await apiMethods.get(ENDPOINTS.BY_ID(deptId))
    } catch (error) {
      console.error(`❌ Error fetching department ${deptId}:`, error)
      throw error
    }
  },

  // ✅ Create department
  createDepartment: async (deptData) => {
    try {
      return await apiMethods.post(ENDPOINTS.ADD, { 
        deptName: deptData.deptName.trim(),
        description: deptData.description || '',
        status: deptData.status || 'ACTIVE'
      })
    } catch (error) {
      console.error('❌ Error creating department:', error)
      throw error
    }
  },

  // ✅ Update department
  updateDepartment: async (deptId, deptData) => {
    try {
      return await apiMethods.put(ENDPOINTS.BY_ID(deptId), {
        deptName: deptData.deptName.trim(),
        description: deptData.description || '',
        status: deptData.status || 'ACTIVE'
      })
    } catch (error) {
      console.error(`❌ Error updating department ${deptId}:`, error)
      throw error
    }
  },

  // ✅ Delete department
  deleteDepartment: async (deptId) => {
    try {
      return await apiMethods.delete(ENDPOINTS.BY_ID(deptId))
    } catch (error) {
      console.error(`❌ Error deleting department ${deptId}:`, error)
      throw error
    }
  },

  // ✅ Get paginated departments - USES /department/paged
  getDepartmentsPaginated: async (page = 0, size = 10, sortBy = 'deptName', sortDir = 'ASC') => {
    console.log(`🔄 Fetching departments page ${page}, size ${size} from /department/paged...`)
    try {
      const response = await apiMethods.get(ENDPOINTS.PAGED, {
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
      console.error('❌ Error fetching paginated departments:', error)
      return {
        content: [],
        totalPages: 0,
        totalElements: 0,
        pageNumber: page,
        pageSize: size
      }
    }
  },

  // ✅ Search departments (client-side)
  searchDepartments: async (searchTerm) => {
    try {
      const departments = await departmentService.getAllDepartments()
      if (!searchTerm?.trim()) return departments
      const term = searchTerm.toLowerCase().trim()
      return departments.filter(dept => 
        dept.deptName?.toLowerCase().includes(term) ||
        dept.deptId?.toString().includes(term)
      )
    } catch (error) {
      console.error('❌ Error searching departments:', error)
      return []
    }
  }
}

// ============= EXPORTS =============
export const getAllDepartments = departmentService.getAllDepartments
export const getDepartmentById = departmentService.getDepartmentById
export const createDepartment = departmentService.createDepartment
export const updateDepartment = departmentService.updateDepartment
export const deleteDepartment = departmentService.deleteDepartment
export const searchDepartments = departmentService.searchDepartments
export const getDepartmentsPaginated = departmentService.getDepartmentsPaginated

export default departmentService