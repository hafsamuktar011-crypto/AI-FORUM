import { BrowserRouter, Navigate, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./Context/AuthContext.jsx";
import ProtectedRoute from "./Components/ProtectedRoute.jsx";
import Landing from "./pages/Landing/Landing.jsx";
import Auth from "./pages/Auth/Auth.jsx";
import QuestionDetail from "./pages/QuestionDetail/QuestionDetail.jsx";

import Dashboard from "./pages/Dashboard/Dashboard.jsx";
import DashboardHome from "./pages/Dashboard/DashboardHome.jsx";

import AskQuestion from "../src/pages/Dashboard/AskQuestion.jsx"
import AskQuestionPage from "./pages/Dashboard/AskQuestion.jsx";

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Public routes */}
          <Route path="/" element={<Landing />} />
          <Route path="/auth" element={<Auth />} />
          <Route
            path="/question/:questionHash"
            element={
              <ProtectedRoute>
                <QuestionDetail />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />

          {/* Protected routes */}
          <Route>
            {/* protected dashboard routes */}
            <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            {/* dashboard home */}
            <Route path="/dashboard/home" element={<ProtectedRoute><DashboardHome /></ProtectedRoute>} />
            {/* ask question */}
            <Route path="/questions/ask" element={<ProtectedRoute><AskQuestion /></ProtectedRoute>} />

            {/* your topics */}
            <Route path="/my-questions" element={<ProtectedRoute><DashboardHome /></ProtectedRoute>} />

            {/* knowledge base */}
            <Route path="/dashboard/knowledge-base" element={<ProtectedRoute><DashboardHome /></ProtectedRoute>} />

            {/* unknown routes */}
            <Route path="*" element={<Navigate to="/" replace />} />

          </Route>
        </Routes>
        
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;