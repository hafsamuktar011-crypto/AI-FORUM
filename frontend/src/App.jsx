
import { BrowserRouter, Navigate, Routes, Route } from "react-router-dom";

import { AuthProvider } from "./Context/AuthContext.jsx";
import ProtectedRoute from "./Components/ProtectedRoute.jsx";

import Landing from "./pages/Landing/Landing.jsx";
import Auth from "./pages/Auth/Auth.jsx";
import YourTopics from "./pages/Dashboard/YourTopic.jsx";
import QuestionDetail from "./pages/QuestionDetail/QuestionDetail.jsx";

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Landing />} />
          <Route path="/auth" element={<Auth />} />

          {/* Protected Dashboard */}
          <Route
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="/my-questions" replace />} />

            {/* Your Topics */}
            <Route path="my-questions" element={<YourTopics />} />

            {/* Question Details */}
            <Route
              path="my-questions/:questionHash"
              element={<QuestionDetail />}
            />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
