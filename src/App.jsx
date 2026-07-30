import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminLayout from "./components/AdminLayout";
import Login from "./pages/Login";
import AdminDashboard from "./pages/AdminDashboard";
import StudentDashboard from "./pages/StudentDashboard";
import AdminBooks from "./pages/AdminBooks";
import AdminCategories from "./pages/AdminCategories";
import AdminAuthors from "./pages/AdminAuthors";
import AdminStudents from "./pages/AdminStudents";
import AdminIssueBooks from "./pages/AdminIssueBooks";
import AdminReturnBooks from "./pages/AdminReturnBooks";
import AdminFines from "./pages/AdminFines";
import AdminReports from "./pages/AdminReports";
import StudentLayout from "./components/StudentLayout";
import Register from "./pages/Register";
import StudentBrowseBooks from "./pages/StudentBrowseBooks";
import StudentMyBooks from "./pages/StudentMyBooks";
import StudentProfile from "./pages/StudentProfile";
import BookDetails from "./pages/BookDetails";
import LandingPage from "./pages/LandingPage";
import AdminBorrowRequests from "./pages/AdminBorrowRequests";


export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={["ADMIN"]}>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="books" element={<AdminBooks />} />
            <Route path="categories" element={<AdminCategories />} />
            <Route path="authors" element={<AdminAuthors />} />
            <Route path="students" element={<AdminStudents />} />
            <Route path="borrow-requests" element={<AdminBorrowRequests />} />
            <Route path="issue-books" element={<AdminIssueBooks />} />
            <Route path="return-books" element={<AdminReturnBooks />} />
            <Route path="fines" element={<AdminFines />} />
            <Route path="reports" element={<AdminReports />} />
          </Route>

          <Route
            path="/dashboard"
            element={
              <ProtectedRoute allowedRoles={["STUDENT"]}>
                <StudentLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<StudentDashboard />} />
            <Route path="browse" element={<StudentBrowseBooks />} />
            <Route path="my-books" element={<StudentMyBooks />} />
            <Route path="history" element={<StudentMyBooks />} />
            <Route path="profile" element={<StudentProfile />} />
            <Route path="books/:id" element={<BookDetails />} />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}