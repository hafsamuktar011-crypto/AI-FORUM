import { BrowserRouter, Navigate, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./Context/AuthContext.jsx";
import ProtectedRoute from "./Components/ProtectedRoute.jsx";
import Landing from "./pages/Landing/Landing.jsx";
import Auth from "./pages/Auth/Auth.jsx";
import QuestionDetail from "./pages/QuestionDetail/QuestionDetail.jsx";
import Dashboard from "./pages/Dashboard/Dashboard.jsx";
import AskQuestion from "../src/pages/Dashboard/AskQuestion.jsx"
import {AuthProvider} from "../src/Context/AuthContext.jsx"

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
        </Routes>
        <Route element={<ProtectedRoute><Dashboard /></ProtectedRoute>}>
             <Route path="/my-questions" element={<MyQuestions />} />
              <Route path="/questions/ask" element={<AskQuestion />} />
        </Route>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;