import React from 'react'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import Register from './pages/Register'
import Login from './pages/Login'
import ForgotPassword from './pages/ForgotPassword'
import ResetPassword from './pages/ResetPassword'
import Home from './pages/Home'
import AboutUs from './pages/AboutUs'
import PostAJob from './pages/PostAJob'
import JobSearch from './components/JobSearch'
import ContactUs from './pages/ContactUs'
import Profile from './pages/Profile'
import SignUp from './pages/SignUp'
import AddCompany from './pages/AddCompany'
import Dashboard from './pages/Dashboard'
import JobRecommendations from './pages/JobRecommendations'
import AdminDashboard from './pages/admin/Dashboard'
import UserManagement from './components/admin/UserManagement'
import JobManagement from './components/admin/JobManagement'
import ApplicationManagement from './components/admin/ApplicationManagement'
import CompanyManagement from './components/admin/CompanyManagement'
import Layout from './components/Layout'
import ProtectedRoute from './components/ProtectedRoute'

function App() {
  const router = createBrowserRouter([
    { 
      path: '/', 
      element: <Layout><Home/></Layout> 
    },
    { 
      path: '/register', 
      element: <Layout showNavbar={false} showFooter={false}><Register/></Layout> 
    },
    { 
      path: '/login', 
      element: <Layout showNavbar={false} showFooter={false}><Login/></Layout> 
    },
    { 
      path: '/forgot-password', 
      element: <Layout showNavbar={false} showFooter={false}><ForgotPassword/></Layout> 
    },
    { 
      path: '/reset-password', 
      element: <Layout showNavbar={false} showFooter={false}><ResetPassword/></Layout> 
    },
    { 
      path: '/signup', 
      element: <Layout showNavbar={false} showFooter={false}><SignUp/></Layout> 
    },
    { 
      path: '/dashboard', 
      element: <ProtectedRoute><Layout><Dashboard/></Layout></ProtectedRoute> 
    },
    { 
      path: '/post-job', 
      element: <ProtectedRoute requiredRole="employer"><Layout><PostAJob/></Layout></ProtectedRoute> 
    },
    { 
      path: '/find-job', 
      element: <ProtectedRoute><Layout><JobSearch/></Layout></ProtectedRoute> 
    },
    { 
      path: '/contact', 
      element: <Layout><ContactUs/></Layout> 
    },
    { 
      path: '/about', 
      element: <Layout><AboutUs/></Layout> 
    },
    { 
      path: '/profile', 
      element: <ProtectedRoute><Layout><Profile/></Layout></ProtectedRoute> 
    },
    { 
      path: '/add-company', 
      element: <ProtectedRoute requiredRole="employer"><Layout><AddCompany/></Layout></ProtectedRoute> 
    },
    { 
      path: '/job-recommendations', 
      element: <ProtectedRoute><Layout><JobRecommendations/></Layout></ProtectedRoute> 
    },
    { 
      path: '/admin', 
      element: <ProtectedRoute requiredRole="admin"><Layout showNavbar={false} showFooter={false}><AdminDashboard/></Layout></ProtectedRoute> 
    },
    { 
      path: '/admin/users', 
      element: <ProtectedRoute requiredRole="admin"><Layout showNavbar={false} showFooter={false}><UserManagement/></Layout></ProtectedRoute> 
    },
    { 
      path: '/admin/jobs', 
      element: <ProtectedRoute requiredRole="admin"><Layout showNavbar={false} showFooter={false}><JobManagement/></Layout></ProtectedRoute> 
    },
    { 
      path: '/admin/applications', 
      element: <ProtectedRoute requiredRole="admin"><Layout showNavbar={false} showFooter={false}><ApplicationManagement/></Layout></ProtectedRoute> 
    },
    { 
      path: '/admin/companies', 
      element: <ProtectedRoute requiredRole="admin"><Layout showNavbar={false} showFooter={false}><CompanyManagement/></Layout></ProtectedRoute> 
    }
  ])
  
  return <RouterProvider router={router}/>
}

export default App