import React from "react";
import { useNavigate, useOutletContext } from "react-router-dom";
import "./YourTopics.css";

function YourTopics() {
  const navigate = useNavigate();
  const context = useOutletContext() || {};
  const searchQuery = context.searchQuery || "";
  const topics = context.topics || [];
  // Filter topics by search bar keyword if topics are passed in
  const filteredTopics = topics.filter((topic) =>
    topic.title?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleNewQuestion = () => {
    navigate("/questions/ask");
  };

  return (
    <div className="your-topics-page">
      {/* Top Workspace Card */}
      <section className="topics-header-card">
        <div className="topics-header-text">
          <span className="workspace-tag">YOUR WORKSPACE</span>
          <h1>Your topics</h1>
          <p>
            Only questions you created. Open one to read answers or add follow-ups. Rows use
            the same left accent as your threads on Home.
          </p>
        </div>

        <button className="btn-new-question-primary" onClick={handleNewQuestion}>
          + New question
        </button>
      </section>

      {/* Topics List / Empty State Card */}
      <section className="topics-body-card">
        {filteredTopics.length === 0 ? (
          <div className="empty-state-box">
            <p>
              You have not asked any questions yet. Use Ask a Question in the sidebar to
              start.
            </p>
          </div>
        ) : (
          <div className="topics-list">
            {filteredTopics.map((topic) => (
              <div
                key={topic.id}
                className="topic-row"
                onClick={() => navigate(`/my-questions/${topic.id}`)}
              >
                <h3>{topic.title}</h3>
                <p>{topic.description}</p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default YourTopics;
