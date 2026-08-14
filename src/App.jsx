import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { getToken, getUserType } from './apis/auth';

// User Imports
import UserLayout from './components/layout/UserLayout';
import UserLanding from './pages/user/Landing';
import UserLogin from './pages/user/Login';
import UserSignup from './pages/user/Signup';
import CheckMedicine from './pages/user/CheckMedicine';
import UploadPrescription from './pages/user/UploadPrescription';
import MyReports from './pages/user/MyReports';
import RecentChecks from './pages/user/RecentChecks';
import KidneyCare from './pages/user/KidneyCare';
import HeartCare from './pages/user/HeartCare';
import DiabetesCare from './pages/user/DiabetesCare';
import DietNutrition from './pages/user/DietNutrition';
import SafeFoods from './pages/user/SafeFoods';
import UnsafeFoods from './pages/user/UnsafeFoods';
import Profile from './pages/user/Profile';

import { ThemeProvider } from './context/ThemeContext';

// Admin Imports
import AdminLayout from './components/layout/AdminLayout';
import AdminLanding from './pages/admin/AdminLanding';
import AdminLogin from './pages/admin/AdminLogin';
import UsersManage from './pages/admin/UsersManage';
import MedicinesManage from './pages/admin/MedicinesManage';
import InteractionsManage from './pages/admin/InteractionsManage';
import PrescriptionsManage from './pages/admin/PrescriptionsManage';
import AdminDietNutrition from './pages/admin/AdminDietNutrition';
import ReportsManage from './pages/admin/ReportsManage';
import ContentManagement from './pages/admin/ContentManagement';
import NotificationsManage from './pages/admin/NotificationsManage';
import Settings from './pages/admin/Settings';

const GuestRoute = ({ children }) => {
  const token = getToken();
  const userType = getUserType();
  
  if (token) {
    if (userType === 'admin') return <Navigate to="/admin" replace />;
    return <Navigate to="/" replace />;
  }
  
  return children;
};

function App() {
  return (
    <ThemeProvider>
      <Router>
        <Routes>
          {/* User Routes (Wrapped in UserLayout) */}
          <Route path="/" element={<UserLayout />}>
            <Route index element={<UserLanding />} />
            <Route path="check-medicine" element={<CheckMedicine />} />
            <Route path="upload-prescription" element={<UploadPrescription />} />
            <Route path="my-reports" element={<MyReports />} />
            <Route path="recent-checks" element={<RecentChecks />} />
            <Route path="kidney-care" element={<KidneyCare />} />
            <Route path="heart-care" element={<HeartCare />} />
            <Route path="diabetes" element={<DiabetesCare />} />
            <Route path="diet-nutrition" element={<DietNutrition />} />
            <Route path="safe-foods" element={<SafeFoods />} />
            <Route path="unsafe-foods" element={<UnsafeFoods />} />
            <Route path="profile" element={<Profile />} />
          </Route>

          <Route path="/login" element={<GuestRoute><UserLogin /></GuestRoute>} />
          <Route path="/signup" element={<GuestRoute><UserSignup /></GuestRoute>} />
          
          {/* Admin Routes (Wrapped in AdminLayout) */}
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminLanding />} />
            <Route path="users" element={<UsersManage />} />
            <Route path="medicines" element={<MedicinesManage />} />
            <Route path="interactions" element={<InteractionsManage />} />
            <Route path="prescriptions" element={<PrescriptionsManage />} />
            <Route path="diet-nutrition" element={<AdminDietNutrition />} />
            <Route path="reports" element={<ReportsManage />} />
            <Route path="content" element={<ContentManagement />} />
            <Route path="notifications" element={<NotificationsManage />} />
            <Route path="settings" element={<Settings />} />
          </Route>

          <Route path="/admin/login" element={<GuestRoute><AdminLogin /></GuestRoute>} />
          
          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </ThemeProvider>
  );
}

export default App;
