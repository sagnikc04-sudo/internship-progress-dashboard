import { useEffect, useState } from "react";
import { marked } from "marked";
import {
  CheckCircle2,
  ClipboardList,
  FileText,
  LogOut,
  MessageSquarePlus,
  Plus,
  Trash2,
} from "lucide-react";
import {
  api,
  clearAuthSession,
  getSavedUser,
  setAuthSession,
} from "./api";

const COLUMNS = [
  { key: "todo", label: "To Do" },
  { key: "in_progress", label: "In Progress" },
  { key: "in_review", label: "In Review" },
  { key: "done", label: "Done" },
];

export default function App() {
  const [user, setUser] = useState(() => getSavedUser());
  const [authMode, setAuthMode] = useState("login");
  const [authForm, setAuthForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "intern",
  });

  const [activeTab, setActiveTab] = useState("kanban");
  const [tasks, setTasks] = useState([]);
  const [reports, setReports] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const [newTask, setNewTask] = useState({
    title: "",
    description: "",
    priority: "medium",
    status: "todo",
  });

  const [reportForm, setReportForm] = useState({
    week_label: "Week 1 - Dec 2026",
    markdown_content:
      "### Completed This Week\n- Implemented API endpoints\n\n### Blockers\n- None",
  });
  const [previewMode, setPreviewMode] = useState(false);
  const [feedbackDrafts, setFeedbackDrafts] = useState({});

  async function loadDashboard() {
    setLoading(true);
    setError("");
    try {
      const [taskData, reportData, statsData] = await Promise.all([
        api.getTasks(),
        api.getReports(),
        api.getAnalytics(),
      ]);
      setTasks(taskData || []);
      setReports(reportData || []);
      setAnalytics(statsData || null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (user) {
      loadDashboard();
    }
  }, [user]);

  async function handleAuthSubmit(e) {
    e.preventDefault();
    setError("");
    try {
      if (authMode === "login") {
        const res = await api.login(authForm.email, authForm.password);
        setAuthSession(res.access_token, res.user);
        setUser(res.user);
      } else {
        const res = await api.register(authForm);
        setAuthSession(res.access_token, res.user);
        setUser(res.user);
      }
    } catch (err) {
      setError(err.message);
    }
  }

  function handleLogout() {
    clearAuthSession();
    setUser(null);
    setTasks([]);
    setReports([]);
    setAnalytics(null);
  }

  async function handleCreateTask(e) {
    e.preventDefault();
    if (!newTask.title.trim()) return;
    setError("");
    try {
      await api.createTask(newTask);
      setNewTask({ title: "", description: "", priority: "medium", status: "todo" });
      await loadDashboard();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleMoveTask(taskId, nextStatus) {
    setError("");
    try {
      await api.updateTask(taskId, { status: nextStatus });
      await loadDashboard();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDeleteTask(taskId) {
    setError("");
    try {
      await api.deleteTask(taskId);
      await loadDashboard();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleCreateReport(e) {
    e.preventDefault();
    if (!reportForm.markdown_content.trim()) return;
    setError("");
    try {
      await api.createReport(reportForm);
      setReportForm((prev) => ({ ...prev, markdown_content: "" }));
      await loadDashboard();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleFeedbackSubmit(e, reportId) {
    e.preventDefault();
    const draft = feedbackDrafts[reportId] || { comment: "", status: "reviewed" };
    if (!draft.comment.trim()) return;
    setError("");
    try {
      await api.addFeedback(reportId, draft);
      setFeedbackDrafts((prev) => ({
        ...prev,
        [reportId]: { comment: "", status: "reviewed" },
      }));
      await loadDashboard();
    } catch (err) {
      setError(err.message);
    }
  }

  if (!user) {
    return (
      <div style={{ maxWidth: 420, margin: "60px auto", padding: 24, fontFamily: "system-ui, sans-serif" }}>
        <h2>Remote Internship Progress Dashboard</h2>
        <p style={{ color: "#666" }}>
          {authMode === "login" ? "Sign in to continue" : "Create an intern or mentor account"}
        </p>

        {error && <div style={{ color: "#b91c1c", marginBottom: 12 }}>{error}</div>}

        <form onSubmit={handleAuthSubmit} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {authMode === "register" && (
            <>
              <input
                type="text"
                placeholder="Full Name"
                required
                value={authForm.name}
                onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })}
                style={{ padding: 8 }}
              />
              <select
                value={authForm.role}
                onChange={(e) => setAuthForm({ ...authForm, role: e.target.value })}
                style={{ padding: 8 }}
              >
                <option value="intern">Intern</option>
                <option value="mentor">Mentor</option>
              </select>
            </>
          )}
          <input
            type="email"
            placeholder="Email"
            required
            value={authForm.email}
            onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
            style={{ padding: 8 }}
          />
          <input
            type="password"
            placeholder="Password"
            required
            value={authForm.password}
            onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
            style={{ padding: 8 }}
          />
          <button type="submit" style={{ padding: 10, cursor: "pointer" }}>
            {authMode === "login" ? "Login" : "Register"}
          </button>
        </form>

        <button
          type="button"
          onClick={() => setAuthMode(authMode === "login" ? "register" : "login")}
          style={{ marginTop: 14, background: "none", border: "none", color: "#2563eb", cursor: "pointer" }}
        >
          {authMode === "login" ? "Need an account? Register" : "Already have an account? Login"}
        </button>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 1200, margin: "0 auto", padding: 24, fontFamily: "system-ui, sans-serif" }}>
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 22 }}>Internship Progress Dashboard</h1>
          <small style={{ color: "#666" }}>
            Signed in as <strong>{user.name || user.email}</strong> ({user.role})
          </small>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <button type="button" onClick={() => setActiveTab("kanban")} style={{ padding: "8px 14px", cursor: "pointer" }}>
            <ClipboardList size={15} style={{ verticalAlign: "middle", marginRight: 6 }} />
            Kanban
          </button>
          <button type="button" onClick={() => setActiveTab("reports")} style={{ padding: "8px 14px", cursor: "pointer" }}>
            <FileText size={15} style={{ verticalAlign: "middle", marginRight: 6 }} />
            Weekly Reports
          </button>
          <button type="button" onClick={handleLogout} style={{ padding: "8px 14px", cursor: "pointer" }}>
            <LogOut size={15} style={{ verticalAlign: "middle", marginRight: 6 }} />
            Logout
          </button>
        </div>
      </header>

      {error && <div style={{ color: "#b91c1c", marginBottom: 14 }}>{error}</div>}
      {loading && <div style={{ marginBottom: 14 }}>Syncing with API...</div>}

      {analytics && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: 12, marginBottom: 24 }}>
          <div style={{ border: "1px solid #ddd", borderRadius: 8, padding: 14 }}>
            <div style={{ fontSize: 12, color: "#666" }}>Total Tasks</div>
            <div style={{ fontSize: 24, fontWeight: 700 }}>{analytics.total_tasks ?? tasks.length}</div>
          </div>
          <div style={{ border: "1px solid #ddd", borderRadius: 8, padding: 14 }}>
            <div style={{ fontSize: 12, color: "#666" }}>Completed</div>
            <div style={{ fontSize: 24, fontWeight: 700 }}>
              <CheckCircle2 size={18} style={{ verticalAlign: "middle", marginRight: 6 }} />
              {analytics.done_tasks ?? tasks.filter((t) => t.status === "done").length}
            </div>
          </div>
          <div style={{ border: "1px solid #ddd", borderRadius: 8, padding: 14 }}>
            <div style={{ fontSize: 12, color: "#666" }}>Weekly Reports</div>
            <div style={{ fontSize: 24, fontWeight: 700 }}>{analytics.total_reports ?? reports.length}</div>
          </div>
        </div>
      )}

      {activeTab === "kanban" ? (
        <>
          <form onSubmit={handleCreateTask} style={{ display: "flex", gap: 10, marginBottom: 20, flexWrap: "wrap" }}>
            <input
              type="text"
              placeholder="New task title..."
              value={newTask.title}
              onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
              style={{ padding: 8, flex: 1, minWidth: 200 }}
            />
            <input
              type="text"
              placeholder="Short description"
              value={newTask.description}
              onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
              style={{ padding: 8, flex: 1, minWidth: 200 }}
            />
            <select
              value={newTask.priority}
              onChange={(e) => setNewTask({ ...newTask, priority: e.target.value })}
              style={{ padding: 8 }}
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
            <button type="submit" style={{ padding: "8px 14px", cursor: "pointer" }}>
              <Plus size={15} style={{ verticalAlign: "middle", marginRight: 4 }} />
              Add Task
            </button>
          </form>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14 }}>
            {COLUMNS.map((col) => {
              const colTasks = tasks.filter((t) => t.status === col.key);
              return (
                <div key={col.key} style={{ border: "1px solid #e5e7eb", borderRadius: 8, padding: 12, background: "#fafafa" }}>
                  <h3 style={{ marginTop: 0, fontSize: 15 }}>
                    {col.label} ({colTasks.length})
                  </h3>
                  <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                    {colTasks.map((task) => (
                      <div key={task.id} style={{ border: "1px solid #d1d5db", borderRadius: 6, padding: 10, background: "#fff" }}>
                        <div style={{ fontWeight: 600 }}>{task.title}</div>
                        {task.description && <p style={{ margin: "6px 0", fontSize: 13, color: "#4b5563" }}>{task.description}</p>}
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 8, gap: 6 }}>
                          <select
                            value={task.status}
                            onChange={(e) => handleMoveTask(task.id, e.target.value)}
                            style={{ padding: 4, fontSize: 12 }}
                          >
                            {COLUMNS.map((c) => (
                              <option key={c.key} value={c.key}>
                                {c.label}
                              </option>
                            ))}
                          </select>
                          <button
                            type="button"
                            onClick={() => handleDeleteTask(task.id)}
                            title="Delete task"
                            style={{ background: "none", border: "none", color: "#dc2626", cursor: "pointer" }}
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
          <div>
            <h3>Submit Weekly Report</h3>
            <form onSubmit={handleCreateReport} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <input
                type="text"
                value={reportForm.week_label}
                onChange={(e) => setReportForm({ ...reportForm, week_label: e.target.value })}
                placeholder="Week label"
                style={{ padding: 8 }}
              />
              <div style={{ display: "flex", gap: 8 }}>
                <button type="button" onClick={() => setPreviewMode(false)} style={{ padding: "6px 12px" }}>
                  Write
                </button>
                <button type="button" onClick={() => setPreviewMode(true)} style={{ padding: "6px 12px" }}>
                  Preview
                </button>
              </div>
              {previewMode ? (
                <div
                  style={{ border: "1px solid #d1d5db", borderRadius: 6, padding: 12, minHeight: 160 }}
                  dangerouslySetInnerHTML={{ __html: marked.parse(reportForm.markdown_content || "") }}
                />
              ) : (
                <textarea
                  rows={8}
                  value={reportForm.markdown_content}
                  onChange={(e) => setReportForm({ ...reportForm, markdown_content: e.target.value })}
                  style={{ padding: 10, fontFamily: "monospace" }}
                />
              )}
              <button type="submit" style={{ padding: 10, cursor: "pointer" }}>
                Submit Report
              </button>
            </form>
          </div>

          <div>
            <h3>Submitted Reports</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              {reports.map((report) => {
                const draft = feedbackDrafts[report.id] || { comment: "", status: "reviewed" };
                return (
                  <div key={report.id} style={{ border: "1px solid #d1d5db", borderRadius: 8, padding: 14 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                      <strong>{report.week_label}</strong>
                      <span style={{ fontSize: 12, padding: "2px 8px", borderRadius: 999, background: "#e5e7eb" }}>
                        {report.status}
                      </span>
                    </div>
                    <div dangerouslySetInnerHTML={{ __html: marked.parse(report.markdown_content || "") }} />

                    {Array.isArray(report.feedbacks) && report.feedbacks.length > 0 && (
                      <div style={{ marginTop: 10, paddingTop: 10, borderTop: "1px solid #eee" }}>
                        <strong style={{ fontSize: 13 }}>Mentor Feedback:</strong>
                        {report.feedbacks.map((fb) => (
                          <div key={fb.id} style={{ fontSize: 13, marginTop: 4 }}>
                            • {fb.comment}
                          </div>
                        ))}
                      </div>
                    )}

                    {user.role === "mentor" && (
                      <form onSubmit={(e) => handleFeedbackSubmit(e, report.id)} style={{ marginTop: 10, display: "flex", gap: 8 }}>
                        <input
                          type="text"
                          placeholder="Add feedback..."
                          value={draft.comment}
                          onChange={(e) =>
                            setFeedbackDrafts((prev) => ({
                              ...prev,
                              [report.id]: { ...draft, comment: e.target.value },
                            }))
                          }
                          style={{ padding: 6, flex: 1 }}
                        />
                        <button type="submit" style={{ padding: "6px 10px", cursor: "pointer" }}>
                          <MessageSquarePlus size={14} />
                        </button>
                      </form>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}