import { useState } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import Dashboard from "./pages/Dashboard/Dashboard";
import AskQuestion from "./pages/Dashboard/AskQuestion";
import YourTopics from "./pages/Dashboard/YourTopics";
import mockTopics from "./data/mockTopics";

function App() {
  const [topics, setTopics] = useState(mockTopics);

  const handleAddTopic = ({ title, body }) => {
    const newTopic = {
      id: Date.now(),
      title,
      description: body,
    };

    setTopics((prev) => [newTopic, ...prev]);
  };

  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Dashboard />}>
          <Route
            path="/"
            element={<Navigate to="/dashboard/your-topics" replace />}
          />

          <Route
            path="/dashboard"
            element={<Navigate to="/dashboard/your-topics" replace />}
          />

          <Route
            path="/dashboard/your-topics"
            element={<YourTopics topics={topics} />}
          />

          <Route
            path="/questions/ask"
            element={<AskQuestion onSubmitQuestion={handleAddTopic} />}
          />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;