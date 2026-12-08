import { useEffect, useMemo, useState } from "react";
import { BookOpen, GraduationCap, Plus, Search, Pencil, Trash2, Users, X, RefreshCw } from "lucide-react";
import { studentsApi } from "./api.js";

const emptyForm = { full_name: "", email: "", course: "" };

function App() {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function loadStudents(query = search) {
    setLoading(true);
    setError("");
    try {
      setStudents(await studentsApi.list(query));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const timer = setTimeout(() => loadStudents(search), 250);
    return () => clearTimeout(timer);
  }, [search]);

  const courseCount = useMemo(() => new Set(students.map((s) => s.course)).size, [students]);

  function startEdit(student) {
    setEditingId(student.id);
    setForm({ full_name: student.full_name, email: student.email, course: student.course });
    setNotice("");
    document.getElementById("student-form")?.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  function resetForm() {
    setEditingId(null);
    setForm(emptyForm);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    try {
      if (editingId) {
        await studentsApi.update(editingId, form);
        setNotice("Student updated successfully.");
      } else {
        await studentsApi.create(form);
        setNotice("Student added successfully.");
      }
      resetForm();
      await loadStudents(search);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(student) {
    if (!window.confirm(`Delete ${student.full_name}? This cannot be undone.`)) return;
    setError("");
    setNotice("");
    try {
      await studentsApi.remove(student.id);
      setNotice("Student deleted.");
      await loadStudents(search);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main className="page-shell">
      <header className="topbar">
        <a className="brand" href="#">
          <span className="brand-icon"><GraduationCap size={23} /></span>
          <span>Campus<span className="brand-light">Desk</span></span>
        </a>
        <span className="topbar-tag">PERN STACK LEARNING PROJECT By Ko Nay Sayar Gyi</span>
      </header>

      <section className="hero">
        <div>
          <p className="eyebrow">STUDENT ADMINISTRATION</p>
          <h1>Student Management</h1>
          <p className="hero-copy">Keep student records organized in one simple place.</p>
        </div>
        <div className="hero-mark"><BookOpen size={38} /></div>
      </section>

      <section className="stats-grid" aria-label="Student statistics">
        <article className="stat-card">
          <div className="stat-icon blue"><Users size={20} /></div>
          <div><p>Total students shown</p><strong>{students.length}</strong></div>
        </article>
        <article className="stat-card">
          <div className="stat-icon purple"><BookOpen size={20} /></div>
          <div><p>Courses represented</p><strong>{courseCount}</strong></div>
        </article>
        <article className="stat-card stat-note">
          <div className="stat-icon green"><GraduationCap size={20} /></div>
          <div><p>Database</p><strong>PostgreSQL</strong><small>Connected through your API</small></div>
        </article>
      </section>

      {(error || notice) && (
        <div className={`message ${error ? "error" : "success"}`} role="status">
          {error || notice}
          <button className="message-close" onClick={() => { setError(""); setNotice(""); }} aria-label="Dismiss"><X size={16} /></button>
        </div>
      )}

      <section className="content-grid">
        <article className="panel form-panel" id="student-form">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">{editingId ? "UPDATE RECORD" : "NEW RECORD"}</p>
              <h2>{editingId ? "Edit student" : "Add a student"}</h2>
            </div>
            {editingId && <button className="icon-button" onClick={resetForm} title="Cancel edit"><X size={18} /></button>}
          </div>
          <form onSubmit={handleSubmit}>
            <label htmlFor="full_name">Full name</label>
            <input id="full_name" value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} placeholder="e.g. Aye Aye" maxLength="120" required />
            <label htmlFor="email">Email address</label>
            <input id="email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="student@example.com" maxLength="255" required />
            <label htmlFor="course">Course</label>
            <input id="course" value={form.course} onChange={(e) => setForm({ ...form, course: e.target.value })} placeholder="e.g. Web Development" maxLength="120" required />
            <button className="primary-button submit-button" type="submit" disabled={saving}>
              {saving ? "Saving..." : <><Plus size={18} /> {editingId ? "Save changes" : "Add student"}</>}
            </button>
          </form>
          <p className="form-hint">All fields are required. Email addresses must be unique.</p>
        </article>

        <article className="panel list-panel">
          <div className="list-heading">
            <div><p className="eyebrow">YOUR DATABASE</p><h2>Student records</h2></div>
            <button className="icon-button refresh-button" onClick={() => loadStudents()} title="Refresh records"><RefreshCw size={17} /></button>
          </div>
          <div className="search-box">
            <Search size={18} />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name, email, or course..." aria-label="Search students" />
          </div>

          {loading ? (
            <div className="empty-state">Loading student records...</div>
          ) : students.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon"><Users size={26} /></div>
              <strong>{search ? "No matching students" : "No students yet"}</strong>
              <p>{search ? "Try another search term." : "Add your first student using the form."}</p>
            </div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead><tr><th>STUDENT</th><th>COURSE</th><th>ACTIONS</th></tr></thead>
                <tbody>
                  {students.map((student) => (
                    <tr key={student.id}>
                      <td>
                        <div className="student-cell">
                          <span className="avatar">{student.full_name.trim().charAt(0).toUpperCase()}</span>
                          <span><strong>{student.full_name}</strong><small>{student.email}</small></span>
                        </div>
                      </td>
                      <td><span className="course-pill">{student.course}</span></td>
                      <td>
                        <div className="actions">
                          <button className="action-button edit" onClick={() => startEdit(student)} aria-label={`Edit ${student.full_name}`} title="Edit"><Pencil size={16} /></button>
                          <button className="action-button delete" onClick={() => handleDelete(student)} aria-label={`Delete ${student.full_name}`} title="Delete"><Trash2 size={16} /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <div className="list-footer"><span>{students.length} record{students.length === 1 ? "" : "s"}</span><span>Live data from PostgreSQL</span></div>
        </article>
      </section>
      <footer>Built for learning · React · Express · PostgreSQL · Node.js</footer>
    </main>
  );
}

export default App;
