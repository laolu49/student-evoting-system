import { BrowserRouter as Router, Routes, Route, Navigate, Outlet } from "react-router-dom";
import LoginPage from "./pages/LoginPage";
import Dashboard from "./pages/Dashboard";
import VotingPage from "./pages/VotingPage";
import Profile from "./pages/Profile";
import AdminLogin from "./pages/AdminLogin";
import AdminDashboard from "./pages/AdminDashboard";
import AdminCandidateRegistration from "./pages/AdminCandidateRegistration";
import AdminResults from "./pages/AdminResults";
import AdminChangePassword from "./pages/AdminChangePassword"; 
import AdminCandidateList from "./pages/AdminCandidateList";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import ResetPassword from "./pages/ResetPassword";
import RegistrationPage from "./pages/RegistrationPage";

function AdminProtectedRoute() {
    const adminToken = localStorage.getItem("adminToken");
    return adminToken ? <Outlet /> : <Navigate to="/admin-login" />;
}

function App() {
    return (
        <Router>
            <Routes>
                {/* User Routes */}
                <Route path="/" element={<LoginPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/vote/:id" element={<VotingPage />} />
                <Route path="/profile" element={<Profile />} />
                <Route path="/register" element={<RegistrationPage />} />
                <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                <Route path="/reset-password" element={<ResetPassword />} />



                {/* Admin Routes */}
                <Route path="/admin-login" element={<AdminLogin />} />
                <Route element={<AdminProtectedRoute />}>
                    <Route path="/admin-dashboard" element={<AdminDashboard />} />
                    <Route path="/admin/register-candidate" element={<AdminCandidateRegistration />} />
                    <Route path="/admin/results" element={<AdminResults />} />
                    <Route path="/admin/change-password" element={<AdminChangePassword />} />
                    <Route path="/admin/candidates" element={<AdminCandidateList />} />
                </Route>
            </Routes>
        </Router>
    );
}

export default App;
