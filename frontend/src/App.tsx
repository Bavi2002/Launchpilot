import React, { useEffect, useState } from 'react'
import type { FeatureFlag } from './types/FeatureFlag';
import type { Project } from './types/Project';
import type { AuditLog } from './types/AuditLog';

const ENV_BADGE_STYLES: Record<FeatureFlag["environment"], string> = {
  DEVELOPMENT: "bg-sky-500/15 text-sky-300 border-sky-500/30",
  STAGING: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  PRODUCTION: "bg-rose-500/15 text-rose-300 border-rose-500/30",
};

const ACTION_BADGE_STYLES: Record<string, string> = {
  CREATED: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  TOGGLED: "bg-indigo-500/15 text-indigo-300 border-indigo-500/30",
  DELETED: "bg-rose-500/15 text-rose-300 border-rose-500/30",
};

function App() {
  const [username, setUsername] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [token, setToken] = useState<string | null>(localStorage.getItem("token"));
  const [error, setError] = useState<string>("");
  const [flags, setFlags] = useState<FeatureFlag[]>([]);
  const [newName, setNewName] = useState<string>("");
  const [newKey, setNewKey] = useState<string>("");
  const [newRollout, setNewRollout] = useState<number>(0);
  const [newEnv, setNewEnv] = useState<"DEVELOPMENT" | "STAGING" | "PRODUCTION">("DEVELOPMENT");
  const [isRegister, setIsRegister] = useState<boolean>(false);
  const [message, setMessage] = useState<string>("");
  const [projects, setProjects] = useState<Project[]>([]);
  const [projectName, setProjectName] = useState<string>("");
  const [projectDesc, setProjectDesc] = useState<string>("");
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [evalKey, setEvalKey] = useState<string>("");
  const [evalUserId, setEvalUserId] = useState<string>("");
  const [evalResult, setEvalResult] = useState<boolean | null>(null);
  const [activeTab, setActiveTab] = useState<"flags" | "projects" | "evaluate" | "audit">("flags");

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setMessage("");
    const endpoint = isRegister ? "register" : "login";

    const res = await fetch(`http://localhost:8081/api/auth/${endpoint}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });

    if (res.ok) {
      if (isRegister) {
        setMessage("Account created, please login");
        setIsRegister(false);
      } else {
        const jwt = await res.text();
        localStorage.setItem("token", jwt);
        setToken(jwt);
      }
    } else {
      const err = await res.text();
      if (isRegister) {
        setError(err || "Username already exists");
      } else {
        setError("Invalid Username or Password");
      }
    }
  }

  async function fetchFlags(authToken: string) {
    const res = await fetch("http://localhost:8081/api/flags", {
      headers: { Authorization: `Bearer ${authToken}` },
    });

    if (res.ok) {
      const data: FeatureFlag[] = await res.json();
      setFlags(data);
    } else {
      setError("Failed to fetch feature flags");
    }
  }

  async function fetchProjects(authToken: string) {
    const res = await fetch("http://localhost:8081/api/projects", {
      headers: { Authorization: `Bearer ${authToken}` },
    });

    if (res.ok) {
      const data: Project[] = await res.json();
      setProjects(data);
    } else {
      setError("Failed to fetch projects");
    }
  }

  async function fetchAuditLogs(authToken: string) {
    const res = await fetch("http://localhost:8081/api/audit-logs", {
      headers: { Authorization: `Bearer ${authToken}` },
    });

    if (res.ok) {
      const data: AuditLog[] = await res.json();
      setAuditLogs(data);
    } else {
      setError("Failed to fetch audit logs");
    }
  }

  async function handleToggle(id: number) {
    setError("");
    setMessage("");
    const res = await fetch(`http://localhost:8081/api/flags/${id}/toggle`, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${token}` },
    });

    if (res.ok) {
      setMessage("Flag updated");
      fetchFlags(token!);
      fetchAuditLogs(token!);
    } else {
      setError("Failed to toggle flag");
    }
  }

  async function handleDelete(id: number) {
    setError("");
    setMessage("");
    const res = await fetch(`http://localhost:8081/api/flags/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });

    if (res.ok) {
      setMessage("Flag deleted");
      fetchFlags(token!);
      fetchAuditLogs(token!);
    } else {
      setError("Failed to delete flag");
    }
  }

  async function handleCreateFlag(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setMessage("");
    const res = await fetch("http://localhost:8081/api/flags", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        name: newName,
        key: newKey,
        rolloutPercentage: newRollout,
        environment: newEnv,
        enabled: false,
      }),
    });

    if (res.ok) {
      setNewName("");
      setNewRollout(0);
      setNewKey("");
      setMessage("Flag created");
      fetchFlags(token!);
      fetchAuditLogs(token!);
    } else {
      setError("Failed to create flag (check rollout is 0–100 and key is unique)");
    }
  }

  async function handleCreateProject(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setMessage("");
    const res = await fetch("http://localhost:8081/api/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ name: projectName, description: projectDesc }),
    });

    if (res.ok) {
      setProjectDesc("");
      setProjectName("");
      setMessage("Project created");
      fetchProjects(token!);
    } else {
      setError("Failed to create project");
    }
  }

  async function handleEvaluate(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setMessage("");
    const res = await fetch(
      `http://localhost:8081/api/flags/${evalKey}/evaluate?userId=${evalUserId}`,
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );

    if (res.ok) {
      setEvalResult(await res.json());
    } else {
      setError("Failed to evaluate flag");
    }
  }

  useEffect(() => {
    if (token) {
      fetchFlags(token);
      fetchProjects(token);
      fetchAuditLogs(token);
    }
  }, [token]);

  const inputClass =
    "w-full rounded-lg border border-slate-700 bg-slate-800/80 px-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 transition";

  if (token) {
    const enabledCount = flags.filter((f) => f.enabled).length;

    const tabs: { id: typeof activeTab; label: string; count?: number }[] = [
      { id: "flags", label: "Feature Flags", count: flags.length },
      { id: "projects", label: "Projects", count: projects.length },
      { id: "evaluate", label: "Evaluate" },
      { id: "audit", label: "Audit Logs", count: auditLogs.length },
    ];

    return (
      <div className="min-h-screen bg-slate-950 text-slate-100">
        {/* Top Header */}
        <header className="sticky top-0 z-10 border-b border-slate-800 bg-slate-900/80 backdrop-blur">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 text-sm font-bold shadow-lg shadow-indigo-600/30">
                LP
              </div>
              <div>
                <h1 className="text-lg font-bold leading-tight tracking-tight text-white">
                  LaunchPilot
                </h1>
                <p className="text-xs text-slate-400">Feature Flag &amp; Progressive Release</p>
              </div>
            </div>
            <button
              onClick={() => {
                localStorage.removeItem("token");
                setToken(null);
              }}
              className="rounded-lg border border-slate-700 bg-slate-800 px-3.5 py-2 text-sm font-medium text-slate-200 transition hover:border-slate-600 hover:bg-slate-700"
            >
              Logout
            </button>
          </div>
        </header>

        <main className="mx-auto max-w-6xl space-y-6 px-6 py-8">
          {/* Stats Overview */}
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
              <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                Total Flags
              </p>
              <p className="mt-1 text-2xl font-bold text-white">{flags.length}</p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
              <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                Active Flags
              </p>
              <p className="mt-1 text-2xl font-bold text-emerald-400">{enabledCount}</p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
              <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                Projects
              </p>
              <p className="mt-1 text-2xl font-bold text-sky-400">{projects.length}</p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
              <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                Audit Events
              </p>
              <p className="mt-1 text-2xl font-bold text-indigo-400">{auditLogs.length}</p>
            </div>
          </div>

          {/* Feedback Banners */}
          {message && (
            <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-sm text-emerald-300">
              {message}
            </div>
          )}
          {error && (
            <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-sm text-rose-300">
              {error}
            </div>
          )}

          {/* Tab Navigation */}
          <nav className="flex flex-wrap gap-2 border-b border-slate-800 pb-3">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id);
                  setMessage("");
                  setError("");
                }}
                className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition ${
                  activeTab === tab.id
                    ? "bg-indigo-600 text-white shadow shadow-indigo-600/30"
                    : "text-slate-400 hover:bg-slate-800 hover:text-slate-100"
                }`}
              >
                {tab.label}
                {tab.count !== undefined && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs ${
                      activeTab === tab.id
                        ? "bg-indigo-500 text-white"
                        : "bg-slate-800 text-slate-300"
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            ))}
          </nav>

          {/* Feature Flags Tab */}
          {activeTab === "flags" && (
            <div className="space-y-6">
              <form
                onSubmit={handleCreateFlag}
                className="rounded-xl border border-slate-800 bg-slate-900 p-5"
              >
                <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-slate-300">
                  Create Feature Flag
                </h2>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
                  <input
                    type="text"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="Display Name (e.g. Dark Mode)"
                    className={inputClass}
                    required
                  />
                  <input
                    type="text"
                    value={newKey}
                    onChange={(e) => setNewKey(e.target.value)}
                    placeholder="Flag Key (e.g. dark-mode)"
                    className={inputClass}
                    required
                  />
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={newRollout}
                    onChange={(e) => setNewRollout(Number(e.target.value))}
                    placeholder="Rollout %"
                    className={inputClass}
                    required
                  />
                  <select
                    value={newEnv}
                    onChange={(e) =>
                      setNewEnv(e.target.value as "DEVELOPMENT" | "STAGING" | "PRODUCTION")
                    }
                    className={inputClass}
                  >
                    <option value="DEVELOPMENT">Development</option>
                    <option value="STAGING">Staging</option>
                    <option value="PRODUCTION">Production</option>
                  </select>
                  <button
                    type="submit"
                    className="rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-500 active:scale-[0.99]"
                  >
                    + Create Flag
                  </button>
                </div>
              </form>

              <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900">
                {flags.length === 0 ? (
                  <p className="px-6 py-10 text-center text-sm text-slate-400">
                    No feature flags yet. Create your first flag above.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="border-b border-slate-800 bg-slate-900/60 text-xs uppercase tracking-wider text-slate-400">
                        <tr>
                          <th className="px-5 py-3.5">Flag</th>
                          <th className="px-5 py-3.5">Environment</th>
                          <th className="px-5 py-3.5">Rollout</th>
                          <th className="px-5 py-3.5">Status</th>
                          <th className="px-5 py-3.5 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800">
                        {flags.map((flag) => (
                          <tr key={flag.id} className="transition hover:bg-slate-800/40">
                            <td className="px-5 py-4">
                              <p className="font-semibold text-white">{flag.name}</p>
                              <p className="font-mono text-xs text-slate-400">{flag.key}</p>
                            </td>
                            <td className="px-5 py-4">
                              <span
                                className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${ENV_BADGE_STYLES[flag.environment]}`}
                              >
                                {flag.environment}
                              </span>
                            </td>
                            <td className="px-5 py-4">
                              <div className="flex items-center gap-3">
                                <div className="h-2 w-24 overflow-hidden rounded-full bg-slate-800">
                                  <div
                                    className="h-full rounded-full bg-indigo-500 transition-all"
                                    style={{ width: `${flag.rolloutPercentage}%` }}
                                  />
                                </div>
                                <span className="text-xs font-medium text-slate-300">
                                  {flag.rolloutPercentage}%
                                </span>
                              </div>
                            </td>
                            <td className="px-5 py-4">
                              <button
                                onClick={() => handleToggle(flag.id)}
                                aria-label={`Toggle ${flag.name}`}
                                className={`relative inline-flex h-6 w-11 items-center rounded-full transition ${
                                  flag.enabled ? "bg-emerald-500" : "bg-slate-700"
                                }`}
                              >
                                <span
                                  className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition ${
                                    flag.enabled ? "translate-x-6" : "translate-x-1"
                                  }`}
                                />
                              </button>
                              <span
                                className={`ml-2.5 text-xs font-medium ${
                                  flag.enabled ? "text-emerald-400" : "text-slate-400"
                                }`}
                              >
                                {flag.enabled ? "ON" : "OFF"}
                              </span>
                            </td>
                            <td className="px-5 py-4 text-right">
                              <button
                                onClick={() => handleDelete(flag.id)}
                                className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs font-medium text-rose-300 transition hover:bg-rose-500/20"
                              >
                                Delete
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Projects Tab */}
          {activeTab === "projects" && (
            <div className="space-y-6">
              <form
                onSubmit={handleCreateProject}
                className="rounded-xl border border-slate-800 bg-slate-900 p-5"
              >
                <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-slate-300">
                  Create Project
                </h2>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <input
                    type="text"
                    value={projectName}
                    onChange={(e) => setProjectName(e.target.value)}
                    placeholder="Project name"
                    className={inputClass}
                    required
                  />
                  <input
                    type="text"
                    value={projectDesc}
                    onChange={(e) => setProjectDesc(e.target.value)}
                    placeholder="Short description"
                    className={inputClass}
                  />
                  <button
                    type="submit"
                    className="rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-500"
                  >
                    + Create Project
                  </button>
                </div>
              </form>

              {projects.length === 0 ? (
                <div className="rounded-xl border border-slate-800 bg-slate-900 px-6 py-10 text-center text-sm text-slate-400">
                  No projects yet. Create your first project above.
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {projects.map((project) => (
                    <div
                      key={project.id}
                      className="rounded-xl border border-slate-800 bg-slate-900 p-5 transition hover:border-slate-700"
                    >
                      <div className="flex items-center justify-between">
                        <h3 className="font-semibold text-white">{project.name}</h3>
                        <span className="font-mono text-xs text-slate-500">#{project.id}</span>
                      </div>
                      <p className="mt-2 text-sm text-slate-400">
                        {project.description || "No description provided."}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Evaluate Flag Tab */}
          {activeTab === "evaluate" && (
            <div className="mx-auto max-w-xl rounded-xl border border-slate-800 bg-slate-900 p-6">
              <h2 className="text-base font-semibold text-white">Flag Evaluation Playground</h2>
              <p className="mt-1 text-sm text-slate-400">
                Test whether a specific user sees a feature flag based on its rollout bucket.
              </p>

              <form onSubmit={handleEvaluate} className="mt-5 space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-slate-400">
                    Flag Key
                  </label>
                  <input
                    type="text"
                    value={evalKey}
                    onChange={(e) => setEvalKey(e.target.value)}
                    placeholder="e.g. dark-mode"
                    className={inputClass}
                    required
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-slate-400">
                    User ID
                  </label>
                  <input
                    type="text"
                    value={evalUserId}
                    onChange={(e) => setEvalUserId(e.target.value)}
                    placeholder="e.g. alice"
                    className={inputClass}
                    required
                  />
                </div>
                <button
                  type="submit"
                  className="w-full rounded-lg bg-indigo-600 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-500"
                >
                  Evaluate Flag
                </button>
              </form>

              {evalResult !== null && (
                <div
                  className={`mt-5 flex items-center justify-between rounded-lg border px-4 py-3 ${
                    evalResult
                      ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                      : "border-slate-700 bg-slate-800 text-slate-300"
                  }`}
                >
                  <span className="text-sm font-medium">
                    Result for <span className="font-mono">{evalUserId}</span> on{" "}
                    <span className="font-mono">{evalKey}</span>
                  </span>
                  <span className="rounded-full bg-black/25 px-3 py-1 text-xs font-bold tracking-wide">
                    {evalResult ? "ENABLED" : "DISABLED"}
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Audit Logs Tab */}
          {activeTab === "audit" && (
            <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900">
              {auditLogs.length === 0 ? (
                <p className="px-6 py-10 text-center text-sm text-slate-400">
                  No audit events recorded yet.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-slate-800 bg-slate-900/60 text-xs uppercase tracking-wider text-slate-400">
                      <tr>
                        <th className="px-5 py-3.5">Action</th>
                        <th className="px-5 py-3.5">Flag Key</th>
                        <th className="px-5 py-3.5">Details</th>
                        <th className="px-5 py-3.5">Timestamp</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                      {auditLogs.map((log) => (
                        <tr key={log.id} className="transition hover:bg-slate-800/40">
                          <td className="px-5 py-3.5">
                            <span
                              className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                                ACTION_BADGE_STYLES[log.action] ??
                                "border-slate-700 bg-slate-800 text-slate-300"
                              }`}
                            >
                              {log.action}
                            </span>
                          </td>
                          <td className="px-5 py-3.5 font-mono text-xs text-slate-200">
                            {log.flagKey}
                          </td>
                          <td className="px-5 py-3.5 text-slate-300">{log.details}</td>
                          <td className="px-5 py-3.5 text-xs text-slate-400">
                            {new Date(log.createdAt).toLocaleString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950 p-4 text-slate-100">
      <div className="w-full max-w-sm rounded-2xl border border-slate-800 bg-slate-900 p-7 shadow-2xl shadow-black/40">
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-600 text-lg font-bold shadow-lg shadow-indigo-600/30">
            LP
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white">LaunchPilot</h1>
          <p className="mt-1 text-sm text-slate-400">
            {isRegister ? "Create your developer account" : "Sign in to manage feature flags"}
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-slate-400">
              Username
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter username"
              className={inputClass}
              required
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-slate-400">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              className={inputClass}
              required
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-lg bg-indigo-600 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-500 active:scale-[0.99]"
          >
            {isRegister ? "Register" : "Login"}
          </button>

          <button
            type="button"
            onClick={() => {
              setIsRegister(!isRegister);
              setError("");
              setMessage("");
            }}
            className="w-full text-sm text-indigo-400 transition hover:text-indigo-300 hover:underline"
          >
            {isRegister ? "Already have an account? Login" : "Need an account? Register"}
          </button>
        </form>

        {message && (
          <p className="mt-4 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-center text-sm text-emerald-300">
            {message}
          </p>
        )}
        {error && (
          <p className="mt-4 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-center text-sm text-rose-300">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}

export default App;
