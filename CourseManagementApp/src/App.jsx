import { Routes, Route } from 'react-router-dom'
import { ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import './App.css'

// Import Layout
import MainLayout from './pages/Layout/MainLayout'

// Import Pages
import Login from './pages/Auth/Login'
import Register from './pages/Auth/Register'

import AddRole from './pages/Role/AddRole'

import AddDepartment from './pages/Department/AddDepartment'

import AddUser from './pages/User/AddUser'
import EditUser from './pages/User/EditUser'
import UserDetails from './pages/User/UserDetails'
import UserList from './pages/User/UserList'
import UserManagement from './pages/User/UserManagement'
import UserSearch from './pages/User/UserSearch'

import AddCourse from './pages/Course/AddCourse'

import AddEnrollment from './pages/Enrollment/AddEnrollment'

import AboutUs from './pages/Utils/AboutUs'
import ContactUs from './pages/Utils/COntactUs'

import NotFound from './pages/UI/NotFound'
import EditRole from './pages/Role/EditRole'
import RoleManagement from './pages/Role/RoleManagement'
import RoleList from './pages/Role/RoleList'
import RoleDetails from './pages/Role/RoleDetails'
import EditDepartment from './pages/Department/EditDepartment'
import DepartmentDetails from './pages/Department/DepartmentDetails'
import DepartmentList from './pages/Department/DepartmentList'
import DepartmentManagement from './pages/Department/DepartmentManagement'
import EditCourse from './pages/Course/EditCourse'
import CourseDetails from './pages/Course/CourseDetails'
import CourseList from './pages/Course/CourseList'
import CourseManagement from './pages/Course/CourseManagement'
import EnrollmentManagement from './pages/Enrollment/EnrollmentManagement'
import EnrollmentList from './pages/Enrollment/EnrollmentList'
import EnrollmentDetails from './pages/Enrollment/EnrollmentDetails'
import Dashboard from './pages/Dashboard/Dashboard'

function App() {
  return (
    <>
      <Routes>
        {/* Public Routes (without layout) */}
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />
        
        {/* Protected Routes with Layout */}
        <Route element={<MainLayout />}>
          {/* Default route */}
          <Route path="/dashboard" element={<Dashboard />} />
          
          {/* Role Management */}
          <Route path="/add-role" element={<AddRole />} />
          <Route path="/edit-role/:id" element={<EditRole />} />
          <Route path="/role-details/:id" element={<RoleDetails />} />
          <Route path="/role-list" element={<RoleList />} />
          <Route path="/role-management" element={<RoleManagement />} />
          
          {/* Department Management */}
          <Route path="/add-department" element={<AddDepartment />} />
          <Route path="/edit-department/:id" element={<EditDepartment />} />
          <Route path="/department-details/:id" element={<DepartmentDetails />} />
          <Route path="/department-list" element={<DepartmentList />} />
          <Route path="/department-management" element={<DepartmentManagement />} />
          
          {/* User Management */}
          <Route path="/add-user" element={<AddUser />} />
          <Route path="/edit-user/:id" element={<EditUser />} />
          <Route path="/user-details/:id" element={<UserDetails />} />
          <Route path="/user-list" element={<UserList />} />
          <Route path="/user-management" element={<UserManagement />} />
          <Route path="/user-search" element={<UserSearch />} />


          
          {/* Course Management */}
          <Route path="/add-course" element={<AddCourse />} />
          <Route path="/edit-course/:id" element={<EditCourse />} />
          <Route path="/course-details/:id" element={<CourseDetails />} />
          <Route path="/course-list" element={<CourseList />} />
          <Route path="/course-management" element={<CourseManagement />} />
          
          {/* Enrollment Management */}
          <Route path="/add-enrollment" element={<AddEnrollment />} />
          <Route path="/enrollment-details/:id" element={<EnrollmentDetails />} />
          <Route path="/enrollment-list" element={<EnrollmentList />} />
          <Route path="/enrollment-management" element={<EnrollmentManagement />} />

          <Route path="/about-us" element={<AboutUs />} />
          <Route path="/contact-us" element={<ContactUs />} />
        </Route>
        
        <Route path="*" element={<NotFound />} />
        
      </Routes>
      
      <ToastContainer />
    </>
  )
}

export default App