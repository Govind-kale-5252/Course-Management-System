import { apiMethods } from './api'

const COURSE_ENDPOINTS = {
  BASE: '/course',
  ADD: '/course/add',
  ALL: '/course/all',
  BY_ID: (id) => `/course/${id}`,
  PAGED: '/course/paged',
  BY_DEPARTMENT: (deptId) => `/course/department/${deptId}`,
  BY_TEACHER: (teacherId) => `/course/teacher/${teacherId}`
}

export const courseService = {
  // ============= ORIGINAL METHODS =============
  getAllCourses: async () => {
    try {
      const response = await apiMethods.get(COURSE_ENDPOINTS.ALL)
      return Array.isArray(response) ? response : 
             response?.data ? response.data : 
             response?.content ? response.content : []
    } catch {
      return []
    }
  },

  getCourseById: async (courseId) => {
    try {
      return await apiMethods.get(COURSE_ENDPOINTS.BY_ID(courseId))
    } catch (error) {
      throw error
    }
  },

  // FIXED: Send correct field names matching backend DTO
  createCourse: async (courseData) => {
    if (!courseData?.code?.trim()) throw new Error('Course code is required')
    if (!courseData?.name?.trim()) throw new Error('Course name is required')
    if (!courseData?.teacherId) throw new Error('Teacher is required')
    if (!courseData?.departmentId) throw new Error('Department is required')
    
    // Send EXACT field names that backend expects
    return await apiMethods.post(COURSE_ENDPOINTS.ADD, {
      code: courseData.code.trim(),        // Changed from courseCode to code
      name: courseData.name.trim(),        // Changed from courseName to name
      teacherId: Number(courseData.teacherId),
      departmentId: Number(courseData.departmentId)
    })
  },

  updateCourse: async (courseId, courseData) => {
    try {
      return await apiMethods.put(COURSE_ENDPOINTS.BY_ID(courseId), courseData)
    } catch (error) {
      throw error
    }
  },

  deleteCourse: async (courseId) => {
    try {
      return await apiMethods.delete(COURSE_ENDPOINTS.BY_ID(courseId))
    } catch (error) {
      throw error
    }
  },

  // ✅ ============= PAGINATION METHODS =============
  
  getCoursesPaginated: async (page = 0, size = 10, sortBy = 'name', sortDir = 'ASC') => {
    console.log(`🔄 Fetching courses - Page ${page}, Size ${size}`)
    try {
      const response = await apiMethods.get(COURSE_ENDPOINTS.PAGED, {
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
      console.error('❌ Error fetching paginated courses:', error)
      return {
        content: [],
        totalPages: 0,
        totalElements: 0,
        pageNumber: page,
        pageSize: size
      }
    }
  },

  getCoursesByDepartment: async (deptId, page = 0, size = 10) => {
    try {
      const response = await apiMethods.get(COURSE_ENDPOINTS.BY_DEPARTMENT(deptId), {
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

  getCoursesByTeacher: async (teacherId, page = 0, size = 10) => {
    try {
      const response = await apiMethods.get(COURSE_ENDPOINTS.BY_TEACHER(teacherId), {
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

  searchCourses: async (keyword, page = 0, size = 10) => {
    try {
      const response = await apiMethods.get('/course/search', {
        params: { keyword, page, size }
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
  }
}

// ============= EXPORTS =============
export const getAllCourses = courseService.getAllCourses
export const getCourseById = courseService.getCourseById
export const createCourse = courseService.createCourse
export const updateCourse = courseService.updateCourse
export const deleteCourse = courseService.deleteCourse
export const getCoursesPaginated = courseService.getCoursesPaginated
export const getCoursesByDepartment = courseService.getCoursesByDepartment
export const getCoursesByTeacher = courseService.getCoursesByTeacher
export const searchCourses = courseService.searchCourses

export default courseService