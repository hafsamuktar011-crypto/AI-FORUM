import { useCallback, useEffect, useRef, useState } from "react";
import styles from "./QuestionDetail.module.css";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Bold,
  Braces,
  FileText,
  Grid2X2,
  Link2,
  LogOut,
  MessageSquare,
  Search,
  Send,
  Sparkles,
  X,
  Italic,
} from "lucide-react";
import { useAuth } from "../../Context/AuthContext";
import { authService } from "../../services/auth/auth.service.js";
import { getSingleQuestion } from "../../services/questions/question.service.js";
import {
  assessAnswerFit,
  postAnswer,
} from "../../services/answers/answer.service.js";

const MIN_ANSWER_LENGTH = 20;

function displayName(person) {
  const name = [person?.firstName, person?.lastName].filter(Boolean).join(" ");
  return name || "Forum member";
}

function initials(name) {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join("") || "FM"
  );
}

function formatDate(value) {
  if (!value) return "Date unavailable";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Date unavailable";
  return `${date.getMonth() + 1}/${date.getDate()}/${date.getFullYear()}`;
}

function safeLink(rawUrl) {
  try {
    const url = new URL(rawUrl);
    return ["http:", "https:", "mailto:"].includes(url.protocol)
      ? url.href
      : null;
  } catch {
    return null;
  }
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function htmlToMarkdown(html) {
  const parsed = new DOMParser().parseFromString(html, "text/html");

  const convert = (node) => {
    if (node.nodeType === Node.TEXT_NODE) return node.nodeValue ?? "";
    if (node.nodeType !== Node.ELEMENT_NODE) return "";

    const children = Array.from(node.childNodes, convert).join("");
    switch (node.tagName.toLowerCase()) {
      case "strong":
      case "b":
        return `**${children}**`;
      case "em":
      case "i":
        return `*${children}*`;
      case "code":
        return `\`${children}\``;
      case "pre":
        return `\n\`\`\`\n${node.textContent ?? ""}\n\`\`\`\n`;
      case "a": {
        const href = safeLink(node.getAttribute("href") ?? "");
        return href ? `[${children}](${href})` : children;
      }
      case "br":
        return "\n";
      case "li":
        return `- ${children}\n`;
      case "p":
      case "div":
        return `${children}\n\n`;
      default:
        return children;
    }
  };

  return Array.from(parsed.body.childNodes, convert).join("").trimEnd();
}

function renderInline(text, keyPrefix) {
  const pieces = text.split(
    /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g,
  );
  return pieces.map((piece, index) => {
    const key = `${keyPrefix}-${index}`;
    if (/^\*\*[^*]+\*\*$/.test(piece)) {
      return <strong key={key}>{piece.slice(2, -2)}</strong>;
    }
    if (/^\*[^*]+\*$/.test(piece)) {
      return <em key={key}>{piece.slice(1, -1)}</em>;
    }
    if (/^`[^`]+`$/.test(piece)) {
      return (
        <code key={key} className={styles.utility1}>
          {piece.slice(1, -1)}
        </code>
      );
    }
    const link = piece.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (link) {
      const href = safeLink(link[2]);
      return href ? (
        <a
          key={key}
          href={href}
          target="_blank"
          rel="noreferrer"
          className={styles.utility2}
        >
          {link[1]}
        </a>
      ) : (
        link[1]
      );
    }
    return piece;
  });
}

function MarkdownContent({ content }) {
  const lines = String(content || "")
    .replace(/\r\n?/g, "\n")
    .split("\n");
  const blocks = [];
  let paragraph = [];
  let list = [];
  let listType = null;
  let code = [];
  let inCode = false;

  const flushParagraph = () => {
    if (!paragraph.length) return;
    blocks.push(
      <p key={`p-${blocks.length}`} className={styles.utility3}>
        {paragraph.map((line, index) => (
          <span key={index}>
            {index > 0 && <br />}
            {renderInline(line, `p-${blocks.length}-${index}`)}
          </span>
        ))}
      </p>,
    );
    paragraph = [];
  };
  const flushList = () => {
    if (!list.length) return;
    const List = listType === "ol" ? "ol" : "ul";
    blocks.push(
      <List
        key={`list-${blocks.length}`}
        className={`${styles.markdownList} ${listType === "ol" ? styles.orderedList : styles.unorderedList}`}
      >
        {list.map((item, index) => (
          <li key={index}>
            {renderInline(item, `li-${blocks.length}-${index}`)}
          </li>
        ))}
      </List>,
    );
    list = [];
    listType = null;
  };

  lines.forEach((line, index) => {
    if (line.trim().startsWith("```")) {
      flushParagraph();
      flushList();
      if (inCode) {
        blocks.push(
          <pre key={`code-${blocks.length}`} className={styles.utility4}>
            <code>{code.join("\n")}</code>
          </pre>,
        );
        code = [];
      }
      inCode = !inCode;
      return;
    }
    if (inCode) {
      code.push(line);
      return;
    }
    if (!line.trim()) {
      flushParagraph();
      flushList();
      return;
    }
    const heading = line.match(/^(#{1,3})\s+(.+)$/);
    if (heading) {
      flushParagraph();
      flushList();
      const Tag = `h${heading[1].length}`;
      blocks.push(
        <Tag key={`h-${index}`} className={styles.utility5}>
          {renderInline(heading[2], `h-${index}`)}
        </Tag>,
      );
      return;
    }
    const item = line.match(/^\s*(?:[-*+]\s+|(\d+)\.\s+)(.+)$/);
    if (item) {
      flushParagraph();
      const nextType = item[1] ? "ol" : "ul";
      if (listType && listType !== nextType) flushList();
      listType = nextType;
      list.push(item[2]);
      return;
    }
    const quote = line.match(/^>\s?(.*)$/);
    if (quote) {
      flushParagraph();
      flushList();
      blocks.push(
        <blockquote key={`quote-${index}`} className={styles.utility6}>
          {renderInline(quote[1], `quote-${index}`)}
        </blockquote>,
      );
      return;
    }
    flushList();
    paragraph.push(line);
  });
  flushParagraph();
  flushList();
  if (inCode && code.length) {
    blocks.push(
      <pre key={`code-${blocks.length}`} className={styles.utility7}>
        <code>{code.join("\n")}</code>
      </pre>,
    );
  }

  return <div className={styles.markdown}>{blocks}</div>;
}

function LoadingSkeleton() {
  return (
    <div
      className={styles.utility8}
      role="status"
      aria-label="Loading question details"
    >
      <div className={styles.utility9} />
      <div className={styles.utility10}>
        <div className={styles.utility11}>
          <div className={styles.utility12} />
          <div className={styles.utility13} />
          <div className={styles.utility14} />
          <div className={styles.utility15} />
        </div>
        <div className={styles.utility16}>
          <div className={styles.utility17} />
          <div className={styles.utility18} />
        </div>
      </div>
      <div className={styles.utility19} />
      <div className={styles.utility20} />
    </div>
  );
}

export default function QuestionDetail() {
  const { questionHash: routeQuestionHash } = useParams();
  const questionHash = routeQuestionHash || "demo123456789012";
  const navigate = useNavigate();
  const { user: contextUser, logout } = useAuth();
  const user = contextUser || authService.getStoredUser();
  const [question, setQuestion] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [answerText, setAnswerText] = useState("");
  const [posting, setPosting] = useState(false);
  const [checkingFit, setCheckingFit] = useState(false);
  const [fitResult, setFitResult] = useState(null);
  const [formError, setFormError] = useState("");
  const [formSuccess, setFormSuccess] = useState("");
  const textareaRef = useRef(null);

  const requestIdRef = useRef(0);

  const loadQuestion = useCallback(async () => {
    const requestId = ++requestIdRef.current;
    setLoading(true);
    setLoadError("");
    try {
      const { question: loadedQuestion, answers: loadedAnswers } =
        (await getSingleQuestion(questionHash)) ?? {};
      if (requestId !== requestIdRef.current) return; // stale response
      if (!loadedQuestion || typeof loadedQuestion !== "object")
        throw new Error("Question details were not found.");
      setQuestion(loadedQuestion);
      setAnswers(Array.isArray(loadedAnswers) ? loadedAnswers : []);
    } catch (error) {
      if (requestId !== requestIdRef.current) return;
      setLoadError(
        error.response?.data?.msg ||
          error.message ||
          "Failed to load question details.",
      );
    } finally {
      if (requestId === requestIdRef.current) setLoading(false);
    }
  }, [questionHash]);

  useEffect(() => {
    // Navigating between questions reuses this component: reset the old draft/state.
    setQuestion(null);
    setAnswers([]);
    setAnswerText("");
    setFitResult(null);
    setFormError("");
    setFormSuccess("");
    loadQuestion();
    return () => {
      requestIdRef.current += 1;
    };
  }, [loadQuestion]);

  const author = question?.author;
  const authorName = displayName(author);
  const isOwnQuestion =
    author?.id != null &&
    user?.id != null &&
    String(author.id) === String(user.id);
  const answerLength = answerText.trim().length;
  const canSubmit =
    answerLength >= MIN_ANSWER_LENGTH && !posting && !isOwnQuestion;
  const answerCount = answers.length;
  const relatedQuestions = question?.relatedQuestions ?? [];

  const applyEditorCommand = (command, value) => {
    const editor = textareaRef.current;
    if (!editor) return;
    editor.focus();
    document.execCommand(command, false, value);
    setAnswerText(htmlToMarkdown(editor.innerHTML));
  };

  const insertEditorLink = () => {
    const editor = textareaRef.current;
    if (!editor) return;
    const selection = window.getSelection();
    const savedRange =
      selection?.rangeCount && editor.contains(selection.anchorNode)
        ? selection.getRangeAt(0).cloneRange()
        : null;
    const selectedText = savedRange?.toString() || "";
    const rawUrl = window.prompt("Enter a link URL:", "https://");
    if (!rawUrl) return;
    const href = safeLink(rawUrl.trim());
    if (!href) {
      setFormError("Enter a valid http, https, or mailto link.");
      return;
    }

    editor.focus();
    if (savedRange) {
      selection.removeAllRanges();
      selection.addRange(savedRange);
    }
    const linkText = selectedText || href;
    document.execCommand(
      "insertHTML",
      false,
      `<a href="${escapeHtml(href)}">${escapeHtml(linkText)}</a>`,
    );
    setAnswerText(htmlToMarkdown(editor.innerHTML));
  };

  const handlePaste = (event) => {
    event.preventDefault();
    const text = event.clipboardData.getData("text/plain");
    document.execCommand("insertText", false, text);
  };

  const handleCheckFit = async () => {
    if (answerLength < MIN_ANSWER_LENGTH) {
      setFormError("You need at least 20 characters to check answer fit.");
      return;
    }
    setCheckingFit(true);
    setFormError("");
    setFormSuccess("");
    try {
      const evaluation = await assessAnswerFit(questionHash, answerText.trim());
      const score = Number(evaluation?.score);
      const strength = Number.isNaN(score)
        ? "unknown"
        : score >= 80
          ? "strong"
          : score >= 60
            ? "partial"
            : "weak";
      setFitResult({ strength, note: evaluation?.feedback });
    } catch (error) {
      setFormError(error.response?.data?.msg || error.message);
    } finally {
      setCheckingFit(false);
    }
  };

  const handlePostAnswer = async (event) => {
    event.preventDefault();
    if (answerLength < MIN_ANSWER_LENGTH) {
      setFormError("Your answer must be at least 20 characters.");
      return;
    }
    if (isOwnQuestion) return;
    setPosting(true);
    setFormError("");
    setFormSuccess("");
    try {
      const text = answerText.trim();
      const posted = await postAnswer(questionHash, text);
      const created = posted && typeof posted === "object" ? posted : {};
      setAnswers((current) => [
        ...current,
        {
          ...created,
          content: created.content ?? created.answer ?? text,
          createdAt:
            created.createdAt ?? created.created_at ?? new Date().toISOString(),
          author: user,
        },
      ]);
      setAnswerText("");
      if (textareaRef.current) textareaRef.current.innerHTML = "";
      setFitResult(null);
      setFormSuccess("Your answer has been posted.");
    } catch (error) {
      setFormError(error.response?.data?.msg || error.message);
    } finally {
      setPosting(false);
    }
  };

  const authorDate = question?.createdAt;

  return (
    <div className={styles.utility21}>
      <aside className={styles.utility22}>
        <Link to="/" className={styles.utility23}>
          <span className={styles.utility24}>
            <MessageSquare size={20} fill="currentColor" />
          </span>
          <span>
            <span className={styles.utility25}>Evangadi Forum</span>
            <span className={styles.utility26}>
              Learn together. Ask with context.
            </span>
          </span>
        </Link>
        <nav aria-label="Main navigation" className={styles.utility27}>
          <p className={styles.utility28}>Navigate</p>
          <Link to="/dashboard" className={styles.utility29}>
            <Grid2X2 size={18} />
            Home
          </Link>
          <Link to="/topics" className={styles.utility29}>
            <MessageSquare size={18} />
            Your Topics
          </Link>
          <Link to="/knowledge-base" className={styles.utility29}>
            <FileText size={18} />
            Knowledge Base
          </Link>
        </nav>
        <div className={styles.utility30}>
          <button
            type="button"
            onClick={() => navigate("/ask")}
            className={styles.utility31}
          >
            New Question
          </button>
          <div className={styles.utility32}>
            <div className={styles.utility33}>
              <span className={styles.utility34}>
                {initials(displayName(user))}
              </span>
              <span>
                <span className={styles.utility35}>{displayName(user)}</span>
                <span className={styles.utility36}>Learner</span>
              </span>
            </div>
            <button type="button" onClick={logout} className={styles.utility37}>
              <LogOut size={15} />
              Logout
            </button>
          </div>
        </div>
      </aside>

      <div className={styles.utility38}>
        <header className={styles.utility39}>
          <div className={styles.utility40}>
            <h1 className={styles.utility41}>Discussion</h1>
            <p className={styles.utility42}>
              Read the thread, review related topics, and reply with markdown if
              you can help.
            </p>
          </div>
          <label className={styles.utility43}>
            <Search size={16} />
            <input
              aria-label="Search questions"
              placeholder="Search questions by keyword..."
              className={styles.utility44}
            />
          </label>
          <div className={styles.utility45}>
            <span className={styles.utility46}>{displayName(user)}</span>
            <span className={styles.utility47}>
              {initials(displayName(user))}
            </span>
            <button
              type="button"
              onClick={logout}
              aria-label="Log out"
              className={styles.utility48}
            >
              <LogOut size={19} />
            </button>
          </div>
        </header>

        <main className={styles.utility49}>
          {loading ? (
            <LoadingSkeleton />
          ) : loadError ? (
            <div className={styles.utility50}>
              <p className={styles.utility51}>{loadError}</p>
              <button
                type="button"
                onClick={() => navigate("/dashboard")}
                className={styles.utility52}
              >
                Return to Dashboard
              </button>
            </div>
          ) : (
            <div className={styles.utility53}>
              <button
                type="button"
                onClick={() => navigate(-1)}
                className={styles.utility54}
              >
                <ArrowLeft size={16} />
                Back to feed
              </button>

              <div className={styles.utility55}>
                <article className={styles.utility56}>
                  <div className={styles.utility57}>
                    <span
                      className={`${styles.questionAvatar} ${isOwnQuestion ? styles.ownQuestionAvatar : styles.otherQuestionAvatar}`}
                    >
                      {initials(authorName)}
                    </span>
                    <div>
                      <p className={styles.utility58}>{authorName}</p>
                      <p className={styles.utility59}>
                        Posted {formatDate(authorDate)}
                      </p>
                    </div>
                  </div>
                  <h2 className={styles.utility60}>{question?.title}</h2>
                  <MarkdownContent
                    content={question?.content ?? question?.body}
                  />
                  <div className={styles.utility61}>
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          await navigator.clipboard.writeText(
                            window.location.href,
                          );
                        } catch {
                          /* Clipboard can be unavailable in insecure contexts. */
                        }
                      }}
                      className={styles.utility62}
                    >
                      <Send size={15} />
                      Share
                    </button>
                    <a href="#community-answers" className={styles.utility62}>
                      <MessageSquare size={15} />
                      {answerCount} {answerCount === 1 ? "Answer" : "Answers"}
                    </a>
                  </div>
                </article>

                <aside
                  className={styles.utility16}
                  aria-label="Related questions"
                >
                  <h2 className={styles.utility63}>Related Questions</h2>
                  <div className={styles.utility64}>
                    {relatedQuestions.length ? (
                      relatedQuestions.map((related, index) => (
                        <Link
                          key={
                            related.question_hash ??
                            related.questionHash ??
                            index
                          }
                          to={`/questions/${related.question_hash ?? related.questionHash}`}
                          className={styles.utility65}
                        >
                          <span className={styles.utility66}>
                            {related.title}
                          </span>
                          <span className={styles.utility67}>
                            <span>
                              {related.author
                                ? displayName(related.author)
                                : "Discussion"}
                            </span>
                            <span>
                              {formatDate(
                                related.created_at ?? related.createdAt,
                              )}
                            </span>
                          </span>
                        </Link>
                      ))
                    ) : (
                      <div className={styles.utility68}>
                        No related questions.
                      </div>
                    )}
                  </div>
                </aside>
              </div>

              <section
                id="community-answers"
                className={styles.utility69}
                aria-labelledby="answers-heading"
              >
                <h2 id="answers-heading" className={styles.utility63}>
                  Community Answers ({answerCount})
                </h2>
                {answerCount === 0 ? (
                  <div className={styles.utility70}>
                    <MessageSquare size={30} className={styles.utility71} />
                    <p className={styles.utility72}>Be the first to help!</p>
                    <p className={styles.utility73}>
                      This question is waiting for an expert like you. Share
                      your knowledge and earn reputation points.
                    </p>
                  </div>
                ) : (
                  <div className={styles.utility64}>
                    {answers.map((answer, index) => {
                      const answerAuthor =
                        answer?.author ??
                        answer?.user ??
                        answer?.authorDetails ??
                        answer ??
                        {};
                      const answerName = displayName(answerAuthor);
                      return (
                        <article
                          key={answer?.id ?? answer?.answer_id ?? index}
                          className={styles.utility74}
                        >
                          <div className={styles.utility75}>
                            <span className={styles.utility76}>
                              {initials(answerName)}
                            </span>
                            <div>
                              <p className={styles.utility77}>{answerName}</p>
                              <p className={styles.utility78}>
                                {formatDate(
                                  answer?.created_at ?? answer?.createdAt,
                                )}
                              </p>
                            </div>
                          </div>
                          <MarkdownContent
                            content={answer?.content ?? answer?.answer}
                          />
                        </article>
                      );
                    })}
                  </div>
                )}
              </section>

              <section
                className={styles.utility79}
                aria-labelledby="answer-form-heading"
              >
                <h2 id="answer-form-heading" className={styles.utility80}>
                  Contribute an answer
                </h2>
                {isOwnQuestion ? (
                  <p className={styles.utility81}>
                    You cannot answer your own question.
                  </p>
                ) : (
                  <form onSubmit={handlePostAnswer}>
                    {formError && (
                      <p role="alert" className={styles.utility82}>
                        {formError}
                      </p>
                    )}
                    {formSuccess && (
                      <p role="status" className={styles.utility83}>
                        {formSuccess}
                      </p>
                    )}
                    <div className={styles.utility84}>
                      <div className={styles.utility85}>
                        <div
                          className={styles.utility86}
                          onMouseDown={(event) => event.preventDefault()}
                        >
                          <button
                            type="button"
                            aria-label="Bold"
                            title="Bold"
                            onClick={() => applyEditorCommand("bold")}
                            className={styles.utility87}
                          >
                            <Bold size={16} />
                          </button>
                          <button
                            type="button"
                            aria-label="Italic"
                            title="Italic"
                            onClick={() => applyEditorCommand("italic")}
                            className={styles.utility87}
                          >
                            <Italic size={16} />
                          </button>
                          <span className={styles.utility88} />
                          <button
                            type="button"
                            aria-label="Code"
                            title="Code block"
                            onClick={() =>
                              applyEditorCommand("formatBlock", "pre")
                            }
                            className={styles.utility87}
                          >
                            <Braces size={16} />
                          </button>
                          <button
                            type="button"
                            aria-label="Link"
                            title="Link"
                            onClick={insertEditorLink}
                            className={styles.utility87}
                          >
                            <Link2 size={16} />
                          </button>
                        </div>
                        <span className={styles.utility78}>
                          {answerLength} characters
                        </span>
                      </div>
                      <div
                        ref={textareaRef}
                        contentEditable
                        suppressContentEditableWarning
                        role="textbox"
                        aria-label="Your answer"
                        aria-multiline="true"
                        onInput={(event) => {
                          setAnswerText(
                            htmlToMarkdown(event.currentTarget.innerHTML),
                          );
                          setFitResult(null);
                          setFormError("");
                          setFormSuccess("");
                        }}
                        onPaste={handlePaste}
                        className={styles.utility89}
                        data-placeholder="Type your answer here... Use the toolbar to format your answer."
                      />
                    </div>
                    {fitResult && (
                      <div
                        className={`${styles.fitFeedback} ${String(fitResult.strength).toLowerCase() === "strong" ? styles.strongFit : String(fitResult.strength).toLowerCase() === "partial" ? styles.partialFit : String(fitResult.strength).toLowerCase() === "weak" ? styles.weakFit : styles.unknownFit}`}
                        role="status"
                      >
                        <div className={styles.utility90}>
                          <p className={styles.utility77}>
                            Answer fit: {fitResult.strength}
                          </p>
                          <button
                            type="button"
                            aria-label="Dismiss fit feedback"
                            onClick={() => setFitResult(null)}
                          >
                            <X size={16} />
                          </button>
                        </div>
                        <p className={styles.utility91}>
                          {fitResult.note ||
                            "No additional feedback was provided."}
                        </p>
                      </div>
                    )}
                    <div className={styles.utility92}>
                      <button
                        type="button"
                        onClick={handleCheckFit}
                        disabled={
                          answerLength < MIN_ANSWER_LENGTH ||
                          checkingFit ||
                          posting
                        }
                        className={styles.utility93}
                      >
                        {checkingFit ? (
                          <span
                            aria-hidden="true"
                            className={styles.utility94}
                          />
                        ) : (
                          <Sparkles size={16} />
                        )}
                        {checkingFit ? "Checking fit..." : "Check Answer Fit"}
                      </button>
                      <span className={styles.utility59}>
                        Relevance only. Not grading correctness. You need at
                        least 20 characters.
                      </span>
                    </div>
                    <div className={styles.utility95}>
                      <button
                        type="submit"
                        disabled={!canSubmit}
                        className={styles.utility96}
                      >
                        {posting && (
                          <span
                            aria-hidden="true"
                            className={styles.utility97}
                          />
                        )}
                        {posting ? "Posting..." : "Post Your Answer"}
                      </button>
                    </div>
                  </form>
                )}
              </section>
            </div>
          )}
        </main>

        <footer className={styles.utility98}>
          <div className={styles.utility99}>
            <div>
              <h2 className={styles.utility100}>Evangadi Forum</h2>
              <p className={styles.utility101}>
                A practice space for technical Q&amp;A, peer feedback, and
                AI-assisted
                <br className={styles.utility102} /> search, built for Evangadi
                learners and mentors.
              </p>
              <p className={styles.utility103}>
                © 2026 Evangadi Forum. For educational use.
              </p>
            </div>
            <nav aria-label="Footer" className={styles.utility104}>
              <a href="#about" className={styles.utility87}>
                About
              </a>
              <a href="#privacy" className={styles.utility87}>
                Privacy
              </a>
              <a href="#terms" className={styles.utility87}>
                Terms
              </a>
              <a href="#contact" className={styles.utility87}>
                Contact
              </a>
            </nav>
          </div>
        </footer>
      </div>
    </div>
  );
}
