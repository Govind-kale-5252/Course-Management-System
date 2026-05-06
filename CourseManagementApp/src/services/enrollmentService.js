import { apiMethods } from './api'

const ENROLLMENT_ENDPOINTS = {
  BASE: '/enrollment',
  ADD: '/enrollment/add',
  ALL: '/enrollment/all',
  BY_ID: (id) => `/enrollment/${id}`,
  // ✅ ADD PAGED ENDPOINT (similar to user)
  PAGED: '/enrollment/paged',
  BY_STUDENT: (studentId) => `/enrollment/student/${studentId}`,
  BY_COURSE: (courseId) => `/enrollment/course/${courseId}`,
  ACTIVE: '/enrollment/active'
}

export const enrollmentService = {
  // ============= ORIGINAL METHODS =============
  getAllEnrollments: async () => {
    try {
      const response = await apiMethods.get(ENROLLMENT_ENDPOINTS.ALL)
      return Array.isArray(response) ? response : 
             response?.data ? response.data : 
             response?.content ? response.content : []
    } catch {
      return []
    }
  },

  getEnrollmentById: async (enrollId) => {
    try {
      return await apiMethods.get(ENROLLMENT_ENDPOINTS.BY_ID(enrollId))
    } catch (error) {
      throw error
    }
  },

  createEnrollment: async (enrollData) => {
    if (!enrollData?.studentId) throw new Error('Student is required')
    if (!enrollData?.courseId) throw new Error('Course is required')
    
    return await apiMethods.post(ENROLLMENT_ENDPOINTS.ADD, {
      studentId: enrollData.studentId,
      courseId: enrollData.courseId,
      enrollmentDate: enrollData.enrollmentDate || new Date().toISOString().split('T')[0],
      status: enrollData.status || 'ACTIVE'
    })
  },

  deleteEnrollment: async (enrollId) => {
    try {
      return await apiMethods.delete(ENROLLMENT_ENDPOINTS.BY_ID(enrollId))
    } catch (error) {
      throw error
    }
  },

  // ✅ ============= PAGINATION METHODS =============
  
  getEnrollmentsPaginated: async (page = 0, size = 10, sortBy = 'enrollmentDate', sortDir = 'DESC') => {
    console.log(`🔄 Fetching enrollments - Page ${page}, Size ${size}`)
    try {
      const response = await apiMethods.get(ENROLLMENT_ENDPOINTS.PAGED, {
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
      console.error('❌ Error fetching paginated enrollments:', error)
      return {
        content: [],
        totalPages: 0,
        totalElements: 0,
        pageNumber: page,
        pageSize: size
      }
    }
  },

  getEnrollmentsByStudent: async (studentId, page = 0, size = 10) => {
    try {
      const response = await apiMethods.get(ENROLLMENT_ENDPOINTS.BY_STUDENT(studentId), {
        params: { page, size }
      })
      return {
        content: response?.content || [],
        totalPages: response?.totalPages || 0,
        totalElements: response?.totalElements || 0
      }
    } catch (error) {
      return {
        content: [],
        totalPages: 0,
        totalElements: 0
      }
    }
  },

  getEnrollmentsByCourse: async (courseId, page = 0, size = 10) => {
    try {
      const response = await apiMethods.get(ENROLLMENT_ENDPOINTS.BY_COURSE(courseId), {
        params: { page, size }
      })
      return {
        content: response?.content || [],
        totalPages: response?.totalPages || 0,
        totalElements: response?.totalElements || 0
      }
    } catch (error) {
      return {
        content: [],
        totalPages: 0,
        totalElements: 0
      }
    }
  },

  getActiveEnrollments: async (page = 0, size = 10) => {
    try {
      const response = await apiMethods.get(ENROLLMENT_ENDPOINTS.ACTIVE, {
        params: { page, size }
      })
      return {
        content: response?.content || [],
        totalPages: response?.totalPages || 0,
        totalElements: response?.totalElements || 0
      }
    } catch (error) {
      return {
        content: [],
        totalPages: 0,
        totalElements: 0
      }
    }
  },

  updateEnrollmentStatus: async (enrollId, status, grade = null) => {
    try {
      return await apiMethods.put(ENROLLMENT_ENDPOINTS.BY_ID(enrollId), {
        status,
        grade
      })
    } catch (error) {
      throw error
    }
  }
}

// ============= EXPORTS =============
export const getAllEnrollments = enrollmentService.getAllEnrollments
export const getEnrollmentById = enrollmentService.getEnrollmentById
export const createEnrollment = enrollmentService.createEnrollment
export const deleteEnrollment = enrollmentService.deleteEnrollment
export const getEnrollmentsPaginated = enrollmentService.getEnrollmentsPaginated
export const getEnrollmentsByStudent = enrollmentService.getEnrollmentsByStudent
export const getEnrollmentsByCourse = enrollmentService.getEnrollmentsByCourse
export const getActiveEnrollments = enrollmentService.getActiveEnrollments
export const updateEnrollmentStatus = enrollmentService.updateEnrollmentStatus

export default enrollmentService