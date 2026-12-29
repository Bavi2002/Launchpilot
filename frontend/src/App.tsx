import React, { useCallback, useEffect, useState } from 'react';
import type { FeatureFlag } from './types/FeatureFlag';
import type { Project } from './types/Project';
import type { AuditLog } from './types/AuditLog';

const API_BASE = "http://localhost:8081/api";

const ENV_BADGE_STYLES: Record<FeatureFlag["environment"], string> = {
  DEVELOPMENT: "border-neutral-300 bg-white text-neutral-700",
  STAGING: "border-neutral-400 bg-neutral-100 text-neutral-900",
  PRODUCTION: "border-neutral-900 bg-neutral-900 text-white",
};

const ACTION_BADGE_STYLES: Record<string, string> = {
  CREATED: "border-neutral-900 bg-neutral-900 text-white",
  TOGGLED: "border-neutral-400 bg-neutral-100 text-neutral-900",
  DELETED: "border-neutral-300 bg-white text-neutral-600 line-through decoration-neutral-400",
};

function App() {
  const [username, setUsername] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [token, setToken] = useState<string | null>(localStorage.getItem("token"));
  const [error, setError] = useState<string>("");
  const [message, setMessage] = useState<string>("");
  const [isRegister, setIsRegister] = useState<boolean>(false);

  const [flags, setFlags] = useState<FeatureFlag[]>([]);
  const [newName, setNewName] = useState<string>("");
  const [newKey, setNewKey] = useState<string>("");
  const [newRollout, setNewRollout] = useState<number>(0);
  const [newEnv, setNewEnv] = useState<"DEVELOPMENT" | "STAGING" | "PRODUCTION">("DEVELOPMENT");
  const [selectedProjectId, setSelectedProjectId] = useState<string>("");

  const [projects, setProjects] = useState<Project[]>([]);
  const [projectName, setProjectName] = useState<string>("");
  const [projectDesc, setProjectDesc] = useState<string>("");

  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);

  const [evalKey, setEvalKey] = useState<string>("");
  const [evalUserId, setEvalUserId] = useState<string>("");
  const [evalResult, setEvalResult] = useState<boolean | null>(null);

  const [activeTab, setActiveTab] = useState<"flags" | "projects" | "evaluate" | "audit">("flags");

  const handleLogout = useCallback((expired = false) => {
    localStorage.removeItem("token");
    setToken(null);
    setFlags([]);
    setProjects([]);
    setAuditLogs([]);
    setEvalResult(null);
    setActiveTab("flags");
    setUsername("");
    setPassword("");
    setMessage("");
    setError(expired ? "Session expired. Please sign in again." : "");
  }, []);

  const authCheck = useCallback(
    (res: Response) => {
      if (res.status === 401 || res.status === 403) {
        handleLogout(true);
        return false;
      }
      return true;
    },
    [handleLogout]
  );

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setMessage("");

    const trimmedUsername = username.trim();
    if (!trimmedUsername || !password) {
      setError("Username and password are required.");
      return;
    }

    const endpoint = isRegister ? "register" : "login";

    try {
      const res = await fetch(`${API_BASE}/auth/${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: trimmedUsername, password }),
      });

      if (res.ok) {
        if (isRegister) {
          setMessage("Account created. Please sign in.");
          setIsRegister(false);
          setPassword("");
        } else {
          const jwt = await res.text();
          localStorage.setItem("token", jwt);
          setToken(jwt);
          setPassword("");
        }
      } else {
        const err = await res.text();
        setError(isRegister ? err || "Username already exists." : "Invalid username or password.");
      }
    } catch {
      setError("Unable to reach the server. Please check that the backend is running.");
    }
  }

  const fetchFlags = useCallback(
    async (authToken: string) => {
      try {
        const res = await fetch(`${API_BASE}/flags`, {
          headers: { Authorization: `Bearer ${authToken}` },
        });
        if (!authCheck(res)) return;
        if (res.ok) {
          const data: FeatureFlag[] = await res.json();
          setFlags(data);
        } else {
          setError("Failed to fetch feature flags.");
        }
      } catch {
        setError("Network error while fetching feature flags.");
      }
    },
    [authCheck]
  );

  const fetchProjects = useCallback(
    async (authToken: string) => {
      try {
        const res = await fetch(`${API_BASE}/projects`, {
          headers: { Authorization: `Bearer ${authToken}` },
        });
        if (!authCheck(res)) return;
        if (res.ok) {
          const data: Project[] = await res.json();
          setProjects(data);
        } else {
          setError("Failed to fetch projects.");
        }
      } catch {
        setError("Network error while fetching projects.");
      }
    },
    [authCheck]
  );

  const fetchAuditLogs = useCallback(
    async (authToken: string) => {
      try {
        const res = await fetch(`${API_BASE}/audit-logs`, {
          headers: { Authorization: `Bearer ${authToken}` },
        });
        if (!authCheck(res)) return;
        if (res.ok) {
          const data: AuditLog[] = await res.json();
          setAuditLogs(data);
        } else {
          setError("Failed to fetch audit logs.");
        }
      } catch {
        setError("Network error while fetching audit logs.");
      }
    },
    [authCheck]
  );

  async function handleToggle(id: number) {
    if (!token) return;
    setError("");
    setMessage("");
    try {
      const res = await fetch(`${API_BASE}/flags/${id}/toggle`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!authCheck(res)) return;
      if (res.ok) {
        setMessage("Flag status updated.");
        fetchFlags(token);
        fetchAuditLogs(token);
      } else {
        setError("Failed to toggle feature flag.");
      }
    } catch {
      setError("Network error while toggling feature flag.");
    }
  }

  async function handleDelete(id: number) {
    if (!token) return;
    setError("");
    setMessage("");
    try {
      const res = await fetch(`${API_BASE}/flags/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!authCheck(res)) return;
      if (res.ok) {
        setMessage("Flag deleted.");
        fetchFlags(token);
        fetchAuditLogs(token);
      } else {
        setError("Failed to delete feature flag.");
      }
    } catch {
      setError("Network error while deleting feature flag.");
    }
  }

  async function handleCreateFlag(e: React.FormEvent) {
    e.preventDefault();
    if (!token) return;
    setError("");
    setMessage("");

    const trimmedName = newName.trim();
    const trimmedKey = newKey.trim();
    if (!trimmedName || !trimmedKey) {
      setError("Flag name and key are required.");
      return;
    }

    const payload: Record<string, unknown> = {
      name: trimmedName,
      key: trimmedKey,
      rolloutPercentage: newRollout,
      environment: newEnv,
      enabled: false,
    };

    if (selectedProjectId) {
      payload.project = { id: Number(selectedProjectId) };
    }

    try {
      const res = await fetch(`${API_BASE}/flags`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(payload),
      });
      if (!authCheck(res)) return;
      if (res.ok) {
        setNewName("");
        setNewKey("");
        setNewRollout(0);
        setSelectedProjectId("");
        setMessage("Feature flag created.");
        fetchFlags(token);
        fetchAuditLogs(token);
      } else {
        setError("Failed to create flag. Ensure the key is unique and rollout is between 0 and 100.");
      }
    } catch {
      setError("Network error while creating feature flag.");
    }
  }

  async function handleCreateProject(e: React.FormEvent) {
    e.preventDefault();
    if (!token) return;
    setError("");
    setMessage("");

    const trimmedName = projectName.trim();
    if (!trimmedName) {
      setError("Project name is required.");
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/projects`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ name: trimmedName, description: projectDesc.trim() }),
      });
      if (!authCheck(res)) return;
      if (res.ok) {
        setProjectName("");
        setProjectDesc("");
        setMessage("Project created.");
        fetchProjects(token);
      } else {
        setError("Failed to create project. Ensure the project name is unique.");
      }
    } catch {
      setError("Network error while creating project.");
    }
  }

  async function handleEvaluate(e: React.FormEvent) {
    e.preventDefault();
    if (!token) return;
    setError("");
    setMessage("");
    setEvalResult(null);

    const trimmedKey = evalKey.trim();
    const trimmedUserId = evalUserId.trim();
    if (!trimmedKey || !trimmedUserId) {
      setError("Both flag key and user ID are required.");
      return;
    }

    try {
      const res = await fetch(
        `${API_BASE}/flags/${encodeURIComponent(trimmedKey)}/evaluate?userId=${encodeURIComponent(trimmedUserId)}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      if (!authCheck(res)) return;
      if (res.ok) {
        setEvalResult(await res.json());
      } else {
        setError("Failed to evaluate flag.");
      }
    } catch {
      setError("Network error while evaluating flag.");
    }
  }

  useEffect(() => {
    if (token) {
      fetchFlags(token);
      fetchProjects(token);
      fetchAuditLogs(token);
    }
  }, [token, fetchFlags, fetchProjects, fetchAuditLogs]);

  const inputClass =
    "w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 placeholder-neutral-400 transition focus:border-neutral-900 focus:outline-none focus:ring-1 focus:ring-neutral-900";

  if (token) {
    const enabledCount = flags.filter((f) => f.enabled).length;
    const prodCount = flags.filter((f) => f.environment === "PRODUCTION").length;

    const tabs: { id: typeof activeTab; label: string; count?: number }[] = [
      { id: "flags", label: "Feature Flags", count: flags.length },
      { id: "projects", label: "Projects", count: projects.length },
      { id: "evaluate", label: "Evaluate" },
      { id: "audit", label: "Audit Logs", count: auditLogs.length },
    ];

    return (
      <div className="min-h-screen bg-neutral-50 text-neutral-950 antialiased">
        {/* Top Bar */}
        <header className="sticky top-0 z-10 border-b border-neutral-200 bg-white/95 backdrop-blur">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3.5">
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-md bg-neutral-950 text-xs font-bold tracking-tight text-white">
                LP
              </div>
              <div>
                <h1 className="text-sm font-semibold tracking-tight text-neutral-950">
                  LaunchPilot
                </h1>
                <p className="text-xs text-neutral-500">Feature Flag &amp; Progressive Release</p>
              </div>
            </div>
            <button
              onClick={() => handleLogout(false)}
              className="rounded-md border border-neutral-300 bg-white px-3 py-1.5 text-xs font-medium text-neutral-900 transition hover:bg-neutral-100"
            >
              Sign out
            </button>
          </div>
        </header>

        <main className="mx-auto max-w-6xl space-y-6 px-6 py-8">
          {/* Metrics Row */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-lg border border-neutral-200 bg-white p-4">
              <p className="text-[11px] font-medium uppercase tracking-wider text-neutral-500">
                Total Flags
              </p>
              <p className="mt-1.5 text-2xl font-semibold tracking-tight text-neutral-950">
                {flags.length}
              </p>
            </div>
            <div className="rounded-lg border border-neutral-200 bg-white p-4">
              <p className="text-[11px] font-medium uppercase tracking-wider text-neutral-500">
                Enabled
              </p>
              <p className="mt-1.5 text-2xl font-semibold tracking-tight text-neutral-950">
                {enabledCount}
              </p>
            </div>
            <div className="rounded-lg border border-neutral-200 bg-white p-4">
              <p className="text-[11px] font-medium uppercase tracking-wider text-neutral-500">
                Production
              </p>
              <p className="mt-1.5 text-2xl font-semibold tracking-tight text-neutral-950">
                {prodCount}
              </p>
            </div>
            <div className="rounded-lg border border-neutral-200 bg-white p-4">
              <p className="text-[11px] font-medium uppercase tracking-wider text-neutral-500">
                Projects
              </p>
              <p className="mt-1.5 text-2xl font-semibold tracking-tight text-neutral-950">
                {projects.length}
              </p>
            </div>
          </div>

          {/* Feedback Banners */}
          {message && (
            <div className="flex items-center justify-between rounded-md border border-neutral-300 bg-white px-4 py-2.5 text-sm text-neutral-900">
              <span>{message}</span>
              <button
                onClick={() => setMessage("")}
                className="text-xs text-neutral-500 hover:text-neutral-900"
              >
                Dismiss
              </button>
            </div>
          )}
          {error && (
            <div className="flex items-center justify-between rounded-md border border-neutral-900 bg-neutral-950 px-4 py-2.5 text-sm text-white">
              <span>{error}</span>
              <button
                onClick={() => setError("")}
                className="text-xs text-neutral-300 hover:text-white"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* Tab Navigation */}
          <nav className="flex flex-wrap gap-1 border-b border-neutral-200">
            {tabs.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    setActiveTab(tab.id);
                    setMessage("");
                    setError("");
                  }}
                  className={`relative flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-medium transition ${
                    isActive
                      ? "border-neutral-950 text-neutral-950"
                      : "border-transparent text-neutral-500 hover:text-neutral-900"
                  }`}
                >
                  {tab.label}
                  {tab.count !== undefined && (
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[11px] font-medium ${
                        isActive
                          ? "bg-neutral-950 text-white"
                          : "bg-neutral-200 text-neutral-700"
                      }`}
                    >
                      {tab.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Feature Flags Tab */}
          {activeTab === "flags" && (
            <div className="space-y-6">
              <form
                onSubmit={handleCreateFlag}
                className="rounded-lg border border-neutral-200 bg-white p-5"
              >
                <h2 className="mb-4 text-xs font-semibold uppercase tracking-wider text-neutral-500">
                  New Feature Flag
                </h2>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
                  <input
                    type="text"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="Display name"
                    className={inputClass}
                    required
                  />
                  <input
                    type="text"
                    value={newKey}
                    onChange={(e) => setNewKey(e.target.value)}
                    placeholder="flag-key"
                    className={`${inputClass} font-mono`}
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
                  <select
                    value={selectedProjectId}
                    onChange={(e) => setSelectedProjectId(e.target.value)}
                    className={inputClass}
                  >
                    <option value="">No project</option>
                    {projects.map((project) => (
                      <option key={project.id} value={project.id}>
                        {project.name}
                      </option>
                    ))}
                  </select>
                  <button
                    type="submit"
                    className="rounded-md bg-neutral-950 px-4 py-2 text-sm font-medium text-white transition hover:bg-neutral-800"
                  >
                    Create Flag
                  </button>
                </div>
              </form>

              <div className="overflow-hidden rounded-lg border border-neutral-200 bg-white">
                {flags.length === 0 ? (
                  <div className="px-6 py-14 text-center">
                    <p className="text-sm font-medium text-neutral-900">No feature flags yet</p>
                    <p className="mt-1 text-xs text-neutral-500">
                      Create your first flag above to start progressive rollouts.
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="border-b border-neutral-200 bg-neutral-50 text-[11px] font-medium uppercase tracking-wider text-neutral-500">
                        <tr>
                          <th className="px-5 py-3">Flag</th>
                          <th className="px-5 py-3">Project</th>
                          <th className="px-5 py-3">Environment</th>
                          <th className="px-5 py-3">Rollout</th>
                          <th className="px-5 py-3">Status</th>
                          <th className="px-5 py-3 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-neutral-200">
                        {flags.map((flag) => (
                          <tr key={flag.id} className="transition hover:bg-neutral-50">
                            <td className="px-5 py-4">
                              <p className="font-medium text-neutral-950">{flag.name}</p>
                              <p className="font-mono text-xs text-neutral-500">{flag.key}</p>
                            </td>
                            <td className="px-5 py-4 text-xs text-neutral-600">
                              {flag.project ? flag.project.name : "—"}
                            </td>
                            <td className="px-5 py-4">
                              <span
                                className={`inline-flex items-center rounded border px-2 py-0.5 text-[11px] font-medium tracking-wide ${ENV_BADGE_STYLES[flag.environment]}`}
                              >
                                {flag.environment}
                              </span>
                            </td>
                            <td className="px-5 py-4">
                              <div className="flex items-center gap-3">
                                <div className="h-1.5 w-24 overflow-hidden rounded-full bg-neutral-200">
                                  <div
                                    className="h-full rounded-full bg-neutral-950 transition-all"
                                    style={{ width: `${flag.rolloutPercentage}%` }}
                                  />
                                </div>
                                <span className="font-mono text-xs text-neutral-700">
                                  {flag.rolloutPercentage}%
                                </span>
                              </div>
                            </td>
                            <td className="px-5 py-4">
                              <div className="flex items-center gap-2.5">
                                <button
                                  onClick={() => handleToggle(flag.id)}
                                  aria-label={`Toggle ${flag.name}`}
                                  className={`relative inline-flex h-5 w-9 items-center rounded-full border transition ${
                                    flag.enabled
                                      ? "border-neutral-950 bg-neutral-950"
                                      : "border-neutral-300 bg-neutral-200"
                                  }`}
                                >
                                  <span
                                    className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-sm transition ${
                                      flag.enabled ? "translate-x-4" : "translate-x-0.5"
                                    }`}
                                  />
                                </button>
                                <span
                                  className={`text-xs font-medium ${
                                    flag.enabled ? "text-neutral-950" : "text-neutral-400"
                                  }`}
                                >
                                  {flag.enabled ? "ON" : "OFF"}
                                </span>
                              </div>
                            </td>
                            <td className="px-5 py-4 text-right">
                              <button
                                onClick={() => handleDelete(flag.id)}
                                className="rounded-md border border-neutral-300 bg-white px-2.5 py-1 text-xs font-medium text-neutral-700 transition hover:border-neutral-950 hover:bg-neutral-950 hover:text-white"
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
                className="rounded-lg border border-neutral-200 bg-white p-5"
              >
                <h2 className="mb-4 text-xs font-semibold uppercase tracking-wider text-neutral-500">
                  New Project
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
                    className="rounded-md bg-neutral-950 px-4 py-2 text-sm font-medium text-white transition hover:bg-neutral-800"
                  >
                    Create Project
                  </button>
                </div>
              </form>

              {projects.length === 0 ? (
                <div className="rounded-lg border border-neutral-200 bg-white px-6 py-14 text-center">
                  <p className="text-sm font-medium text-neutral-900">No projects yet</p>
                  <p className="mt-1 text-xs text-neutral-500">
                    Organize your feature flags by creating a project above.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {projects.map((project) => {
                    const projectFlagCount = flags.filter((f) => f.project?.id === project.id).length;
                    return (
                      <div
                        key={project.id}
                        className="rounded-lg border border-neutral-200 bg-white p-5 transition hover:border-neutral-400"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-semibold text-neutral-950">{project.name}</h3>
                          <span className="rounded border border-neutral-200 bg-neutral-50 px-2 py-0.5 font-mono text-[11px] text-neutral-600">
                            {projectFlagCount} {projectFlagCount === 1 ? "flag" : "flags"}
                          </span>
                        </div>
                        <p className="mt-2 text-sm text-neutral-500">
                          {project.description || "No description provided."}
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Evaluate Tab */}
          {activeTab === "evaluate" && (
            <div className="mx-auto max-w-lg rounded-lg border border-neutral-200 bg-white p-6">
              <h2 className="text-base font-semibold text-neutral-950">Flag Evaluation</h2>
              <p className="mt-1 text-sm text-neutral-500">
                Check whether a specific user falls inside a flag&apos;s rollout bucket.
              </p>

              <form onSubmit={handleEvaluate} className="mt-5 space-y-4">
                <div>
                  <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-neutral-500">
                    Flag Key
                  </label>
                  <input
                    type="text"
                    value={evalKey}
                    onChange={(e) => setEvalKey(e.target.value)}
                    placeholder="e.g. dark-mode"
                    className={`${inputClass} font-mono`}
                    required
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-neutral-500">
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
                  className="w-full rounded-md bg-neutral-950 py-2.5 text-sm font-medium text-white transition hover:bg-neutral-800"
                >
                  Evaluate
                </button>
              </form>

              {evalResult !== null && (
                <div
                  className={`mt-5 flex items-center justify-between rounded-md border px-4 py-3 ${
                    evalResult
                      ? "border-neutral-950 bg-neutral-950 text-white"
                      : "border-neutral-300 bg-neutral-50 text-neutral-900"
                  }`}
                >
                  <span className="text-sm">
                    <span className="font-mono font-medium">{evalUserId.trim()}</span> →{" "}
                    <span className="font-mono font-medium">{evalKey.trim()}</span>
                  </span>
                  <span
                    className={`rounded px-2 py-0.5 text-xs font-semibold tracking-wider ${
                      evalResult
                        ? "bg-white text-neutral-950"
                        : "border border-neutral-300 bg-white text-neutral-600"
                    }`}
                  >
                    {evalResult ? "ENABLED" : "DISABLED"}
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Audit Logs Tab */}
          {activeTab === "audit" && (
            <div className="overflow-hidden rounded-lg border border-neutral-200 bg-white">
              {auditLogs.length === 0 ? (
                <div className="px-6 py-14 text-center">
                  <p className="text-sm font-medium text-neutral-900">No audit events yet</p>
                  <p className="mt-1 text-xs text-neutral-500">
                    Creating, toggling, or deleting a flag will record an event here.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-neutral-200 bg-neutral-50 text-[11px] font-medium uppercase tracking-wider text-neutral-500">
                      <tr>
                        <th className="px-5 py-3">Action</th>
                        <th className="px-5 py-3">Flag Key</th>
                        <th className="px-5 py-3">Details</th>
                        <th className="px-5 py-3 text-right">Timestamp</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-200">
                      {auditLogs.map((log) => (
                        <tr key={log.id} className="transition hover:bg-neutral-50">
                          <td className="px-5 py-3.5">
                            <span
                              className={`inline-flex items-center rounded border px-2 py-0.5 text-[11px] font-medium tracking-wide ${
                                ACTION_BADGE_STYLES[log.action] ??
                                "border-neutral-300 bg-white text-neutral-700"
                              }`}
                            >
                              {log.action}
                            </span>
                          </td>
                          <td className="px-5 py-3.5 font-mono text-xs text-neutral-900">
                            {log.flagKey}
                          </td>
                          <td className="px-5 py-3.5 text-neutral-600">{log.details}</td>
                          <td className="px-5 py-3.5 text-right text-xs text-neutral-500">
                            {log.createdAt ? new Date(log.createdAt).toLocaleString() : "—"}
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
    <div className="flex min-h-screen items-center justify-center bg-neutral-50 p-4 text-neutral-950 antialiased">
      <div className="w-full max-w-sm rounded-xl border border-neutral-200 bg-white p-8 shadow-sm">
        <div className="mb-7 flex flex-col items-center text-center">
          <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-neutral-950 text-sm font-bold tracking-tight text-white">
            LP
          </div>
          <h1 className="text-xl font-semibold tracking-tight text-neutral-950">LaunchPilot</h1>
          <p className="mt-1 text-sm text-neutral-500">
            {isRegister ? "Create an account to get started" : "Sign in to manage feature flags"}
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-neutral-500">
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
            <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-neutral-500">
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
            className="w-full rounded-md bg-neutral-950 py-2.5 text-sm font-medium text-white transition hover:bg-neutral-800"
          >
            {isRegister ? "Create Account" : "Sign in"}
          </button>

          <button
            type="button"
            onClick={() => {
              setIsRegister(!isRegister);
              setError("");
              setMessage("");
            }}
            className="w-full text-center text-xs font-medium text-neutral-600 transition hover:text-neutral-950 hover:underline"
          >
            {isRegister ? "Already have an account? Sign in" : "Need an account? Register"}
          </button>
        </form>

        {message && (
          <p className="mt-4 rounded-md border border-neutral-300 bg-neutral-50 px-3 py-2 text-center text-xs text-neutral-900">
            {message}
          </p>
        )}
        {error && (
          <p className="mt-4 rounded-md border border-neutral-900 bg-neutral-950 px-3 py-2 text-center text-xs text-white">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}

export default App;
