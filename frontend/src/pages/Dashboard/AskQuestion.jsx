import React, { useState } from "react";
import { apiClient } from "../../../src/services/core/api.client.js"; 
import { useNavigate } from "react-router-dom";
import "./AskQuestion.css";

function AskQuestion({ onSubmitQuestion }) {
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async(e) => {
    e.preventDefault();
    const trimmedTitle = title.trim();
    const trimmedBody = body.trim();

    if (trimmedTitle.length < 5 || trimmedTitle.length > 255) {
      setError("Title must be between 5 and 255 characters.");
      return;
    }

    if (trimmedBody.length < 10) {
      setError("Body must contain a minimum of 10 characters detailing your problem.");
      return;
    }

    setError("");
    setLoading(true);

    try{
      const res=await apiClient.post("/api/questions",
         { title: trimmedTitle, 
          body: trimmedBody });
    
    if(onSubmitQuestion){
      await onSubmitQuestion(res.data);
    } 
  navigate("/dashboard/your-topics"); 
}
    catch(err){
      const errorMessage = err.response?.data?.message ||
                           err.response?.data?.error ||
                          "Failed to submit question. Please try again.";
      setError(errorMessage);
    }
    finally{
      setLoading(false);
    }
  };

  return (
    <div className="ask-question-page">
      {/* Page Heading */}
      <header className="ask-header">
        <span className="ask-tag">ASK THE COHORT</span>
        <h1>Publish to the forum</h1>
        <p>
          Public threads help the whole cohort. Write as if a classmate will debug your issue
          tomorrow. They only know what you put on the page.
        </p>
      </header>

      {/* Guidelines Card */}
      <section className="guidelines-card">
        <h2>Write questions people can answer in one pass</h2>
        <p className="guidelines-intro">
          Mentors volunteer their time. Give them runnable context, expected vs actual behavior,
          and a tight scope so they can reproduce the issue without guessing your setup.
        </p>

        <h3>Checklist before you post</h3>
        <ul>
          <li>
            <strong>Title as a headline</strong> that states the symptom and tech stack (e.g.,
            &ldquo;React 19: state resets after navigation&rdquo;).
          </li>
          <li>
            <strong>Repro steps</strong> numbered, with environment (OS, browser, Node version)
            when it matters.
          </li>
          <li>
            <strong>Minimal code</strong> in fenced markdown blocks; trim unrelated lines so
            readers scan faster.
          </li>
          <li>
            <strong>Exact errors</strong> copied verbatim, including stack trace snippets when
            debugging backend routes.
          </li>
        </ul>

        <h3>Validation rules (enforced by the form)</h3>
        <ul>
          <li>
            <strong>Title length:</strong> Must be between 5 and 255 characters.
          </li>
          <li>
            <strong>Body length:</strong> Must contain a minimum of 10 characters detailing your
            problem.
          </li>
          <li>
            <strong>Single topic:</strong> Split unrelated bugs into separate threads so search
            and embeddings stay precise.
          </li>
        </ul>
      </section>

      {/* Question Form Card */}
      <form className="ask-form-card" onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="question-title">Title</label>
          <span className="field-hint">
            Be specific and imagine you&apos;re asking a question to another person.
          </span>
          <input
            id="question-title"
            type="text"
            placeholder="e.g. How do I handle state management using Context API in React?"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={255}
          />
        </div>

        <div className="form-group">
          <label htmlFor="question-body">What are the details of your problem?</label>
          <span className="field-hint">
            Introduce the problem and expand on what you put in the title. Minimum 10
            characters.
          </span>
          <textarea
            id="question-body"
            rows={7}
            placeholder="Describe your setup, what you tried, and any exact error messages..."
            value={body}
            onChange={(e) => setBody(e.target.value)}
          />
          <div className="char-count">{body.length} characters</div>
        </div>

        {error && <p className="form-error">{error}</p>}

        <div className="form-actions">
          <button
            type="button"
            className="btn-cancel"
            onClick={() => navigate("/dashboard/your-topics")}
          >
            Cancel
          </button>
          <button type="submit" 
             className="btn-submit-question" 
             disabled={loading}>
            {loading ? "Posting..." : "Post Your Question"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default AskQuestion;
