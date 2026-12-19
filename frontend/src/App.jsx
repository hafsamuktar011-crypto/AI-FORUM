import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./Context/AuthContext";
import Landing from "./pages/Landing/Landing";
import QuestionDetail from "./pages/QuestionDetail/QuestionDetail.jsx";

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<Landing />} />

          <Route
            path="/questions/:questionHash"
            element={<QuestionDetail />}
          />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;