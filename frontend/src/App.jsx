import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./Context/AuthContext";
import Landing from "./pages/Landing/Landing";
import QuestionDetail from "./pages/QuestionDetail/QuestionDetail.jsx";
im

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
          <Route element={<Layout />}>
  <Route path="/dashboard" element={<Dashboard />} />
  <Route path="/questions/ask" element={<PostQuestion />} />
</Route>

        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;