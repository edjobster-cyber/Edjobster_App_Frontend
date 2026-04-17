import { Navigate, useRoutes } from 'react-router-dom';
import React, { Suspense, lazy } from 'react';
import PrivateRoutes from './components/PrivateRoutes';
import Loader from './components/Loader';

// Lazy load all page components
const DashboardLayout = lazy(() => import('./layouts/dashboard'));
const LogoOnlyLayout = lazy(() => import('./layouts/LogoOnlyLayout'));
const Login = lazy(() => import('./pages/Login'));
const NotFound = lazy(() => import('./pages/Page404'));
const ActivateAccount = lazy(() => import('./pages/ActivateAccount'));
const ForgotPassword = lazy(() => import('./pages/ForgotPassword'));
const ResetPassword = lazy(() => import('./pages/ResetPassword'));

const RouterContent = () => {
  return useRoutes([
    // Auth routes
    { path: '/login', element: <Login /> },
    { path: '/auth/activate/:token', element: <ActivateAccount /> },
    { path: '/auth/forgot-password', element: <ForgotPassword /> },
    { path: '/auth/reset-password/:token', element: <ResetPassword /> },

    // Dashboard routes
    {
      path: '/dashboard',
      element: (
        <PrivateRoutes>
          <DashboardLayout />
        </PrivateRoutes>
      ),
      children: [
        { index: true, element: <Navigate to="/dashboard/app" /> },
        // Add other dashboard routes here
      ],
    },
    
    // 404 and redirects
    {
      path: '*',
      element: <LogoOnlyLayout />,
      children: [
        { path: '404', element: <NotFound /> },
        { path: '*', element: <Navigate to="/404" replace /> },
      ],
    },
    
    // Add other route configurations here
    
    // Default redirect
    { path: '/', element: <Navigate to="/dashboard" replace /> },
  ]);
};

// Main Router component with Suspense
const Router = () => (
  <Suspense fallback={<Loader />}>
    <RouterContent />
  </Suspense>
);

export default Router;
