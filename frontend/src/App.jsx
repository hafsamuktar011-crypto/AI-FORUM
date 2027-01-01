
import { BrowserRouter, Navigate, Routes, Route } from "react-router-dom";

import { AuthProvider } from "./Context/AuthContext.jsx";
import ProtectedRoute from "./Components/ProtectedRoute.jsx";

import Landing from "./pages/Landing/Landing.jsx";
import Auth from "./pages/Auth/Auth.jsx";
import YourTopics from "./pages/Dashboard/YourTopic.jsx";
import QuestionDetail from "./pages/QuestionDetail/QuestionDetail.jsx";

import Dashboard from "./pages/Dashboard/Dashboard.jsx";
import DashboardHome from "./pages/Dashboard/DashboardHome.jsx";

import AskQuestion from "../src/pages/Dashboard/AskQuestion.jsx"
import Yourtopics from "../src/pages/Dashboard/yourTopics.jsx"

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

          {/* Protected dashboard layout*/}
          <Route  element={
            <ProtectedRoute>
            <Dashboard />
            </ProtectedRoute>
          }
          >
            {/*dashboard home */}
            <Route path="/dashboard"
             element={<Navigate to="/dashboard/home" replace />} 
             />
            <Route path="/dashboard/home" 
            element={<DashboardHome/>}/>


            {/* ask question */}
            <Route path="/questions/ask" 
            element={<AskQuestion />}
             />

            {/* your topics */}
            <Route path="/my-questions" 
            element={<Yourtopics />} />

           </Route>

            {/* unknown routes */}
            <Route path="*" element={<Navigate to="/" replace />} />

          
        </Routes>
        
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;