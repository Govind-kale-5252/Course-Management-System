import { apiMethods } from './api'

const ENDPOINTS = {
  // ✅ ONLY USE WORKING ENDPOINTS
  ALL: '/role/all',              // Working - returns all roles
  BY_ID: (id) => `/role/${id}`, // Working
  ADD: '/role/add',             // Working
  PAGED: '/role/paged'         // Working - paginated roles
}

export const roleService = {
  // ✅ Get all roles - NO PAGINATION (for registration form)
  getAllRoles: async () => {
    console.log('🔄 Fetching ALL roles from /role/all...')
    try {
      const response = await apiMethods.get(ENDPOINTS.ALL)
      
      // Handle response format
      if (Array.isArray(response)) {
        console.log(`✅ Got ${response.length} roles`)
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
      console.error('❌ Error fetching roles:', error)
      return []
    }
  },

  // ✅ Get role by ID
  getRoleById: async (roleId) => {
    try {
      return await apiMethods.get(ENDPOINTS.BY_ID(roleId))
    } catch (error) {
      console.error(`❌ Error fetching role ${roleId}:`, error)
      throw error
    }
  },

  // ✅ Create role
  createRole: async (roleData) => {
    try {
      return await apiMethods.post(ENDPOINTS.ADD, { 
        roleName: roleData.roleName.trim(),
        description: roleData.description || '',
        status: roleData.status || 'ACTIVE'
      })
    } catch (error) {
      console.error('❌ Error creating role:', error)
      throw error
    }
  },

  // ✅ Update role
  updateRole: async (roleId, roleData) => {
    try {
      return await apiMethods.put(ENDPOINTS.BY_ID(roleId), {
        roleName: roleData.roleName.trim(),
        description: roleData.description || '',
        status: roleData.status || 'ACTIVE'
      })
    } catch (error) {
      console.error(`❌ Error updating role ${roleId}:`, error)
      throw error
    }
  },

  // ✅ Delete role
  deleteRole: async (roleId) => {
    try {
      return await apiMethods.delete(ENDPOINTS.BY_ID(roleId))
    } catch (error) {
      console.error(`❌ Error deleting role ${roleId}:`, error)
      throw error
    }
  },

  // ✅ Get paginated roles - USES /role/paged
  getRolesPaginated: async (page = 0, size = 10, sortBy = 'roleName', sortDir = 'ASC') => {
    console.log(`🔄 Fetching roles page ${page}, size ${size} from /role/paged...`)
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
      console.error('❌ Error fetching paginated roles:', error)
      return {
        content: [],
        totalPages: 0,
        totalElements: 0,
        pageNumber: page,
        pageSize: size
      }
    }
  },

  // ✅ Search roles (client-side)
  searchRoles: async (searchTerm) => {
    try {
      const roles = await roleService.getAllRoles()
      if (!searchTerm?.trim()) return roles
      const term = searchTerm.toLowerCase().trim()
      return roles.filter(role => 
        role.roleName?.toLowerCase().includes(term) ||
        role.roleId?.toString().includes(term)
      )
    } catch (error) {
      console.error('❌ Error searching roles:', error)
      return []
    }
  },

  // ✅ Check if role exists
  checkRoleExists: async (roleName) => {
    try {
      const roles = await roleService.getAllRoles()
      return roles.some(role => 
        role.roleName?.toLowerCase() === roleName.toLowerCase()
      )
    } catch (error) {
      return false
    }
  }
}

// ============= EXPORTS =============
export const getAllRoles = roleService.getAllRoles
export const getRoleById = roleService.getRoleById
export const createRole = roleService.createRole
export const updateRole = roleService.updateRole
export const deleteRole = roleService.deleteRole
export const searchRoles = roleService.searchRoles
export const checkRoleExists = roleService.checkRoleExists
export const getRolesPaginated = roleService.getRolesPaginated

export default roleService