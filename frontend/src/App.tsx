import React, { useEffect, useState } from 'react'
import type { FeatureFlag } from './types/FeatureFlag';
import type { Project } from './types/Project';
import type { AuditLog } from './types/AuditLog';
import './App.css'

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


  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const endpoint = isRegister ? "register" : "login";

    const res = await fetch(`http://localhost:8081/api/auth/${endpoint}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });

    if (res.ok) {
      if (isRegister) {
        setMessage("Account created, please login");
        setIsRegister(!isRegister);
      } else {
        const jwt = await res.text();
        localStorage.setItem("token", jwt);
        setToken(jwt);
      }
    } else {
      const err = await res.text();
      if (isRegister) {
        setError("Username already exists: " + err);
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
      setError("Fetching error");
    }
  }

  async function fetchProjects(authToken: string) {
    const res = await fetch("http://localhost:8081/api/projects", {
      headers: { Authorization: `Bearer ${authToken}` },
    })

    if (res.ok) {
      const data: Project[] = await res.json();
      setProjects(data);
    } else {
      setError("Fetching error");
    }
  }

  async function fetchAuditLogs(authToken: string) {
    const res = await fetch("http://localhost:8081/api/audit-logs", {
      headers: { Authorization: `Bearer ${authToken}` }
    })

    if (res.ok) {
      const data: AuditLog[] = await res.json();
      setAuditLogs(data);
    } else {
      setError("Fetching error");
    }
  }


  async function handleToggle(id: number) {
    const res = await fetch(`http://localhost:8081/api/flags/${id}/toggle`, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${token}` },
    })

    if (res.ok) {
      setMessage("Successful");
      fetchFlags(token!);
      fetchAuditLogs(token!);
    } else {
      setError("Error");
    }
  }

  async function handleDelete(id: number) {
    const res = await fetch(`http://localhost:8081/api/flags/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    })

    if (res.ok) {
      setMessage("Successful");
      fetchFlags(token!);
      fetchAuditLogs(token!);
    } else {
      setError("Error");
    }
  }

  async function handleCreateFlag(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("http://localhost:8081/api/flags", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ name: newName, key: newKey, rolloutPercentage: newRollout, environment: newEnv, enabled: false }),
    })

    if (res.ok) {
      setNewName("");
      setNewRollout(0);
      setNewKey("");
      setMessage("Successful");
      fetchFlags(token!);
      fetchAuditLogs(token!);
    } else {
      setError("Error");
    }
  }

  async function handleCreateProject(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("http://localhost:8081/api/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ name: projectName, description: projectDesc }),
    })

    if (res.ok) {
      setProjectDesc("");
      setProjectName("");
      setMessage("Successful");
      fetchProjects(token!);
    } else {
      setError("Error");
    }
  }

  async function handleEvaluate(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch(`http://localhost:8081/api/flags/${evalKey}/evaluate?userId=${evalUserId}`, {
      headers: { Authorization: `Bearer ${token}` },
    })

    if (res.ok) {
      setMessage("Successful");
      setEvalResult(await res.json());
    } else {
      setError("Error");
    }
  }


  useEffect(() => {
    if (token) {
      fetchFlags(token);
      fetchProjects(token);
      fetchAuditLogs(token);
    }
  }, [token])

  if (token) {
    return (
      <div>
        <h1>Launch pilot dashboard</h1>
        {message && <p>{message}</p>}
        {error && <p>{error}</p>}
        <form onSubmit={handleCreateFlag}>
          <input
            type='text'
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder='Dark Mode'
          />
          <input
            type='text'
            value={newKey}
            onChange={(e) => setNewKey(e.target.value)}
            placeholder='dark-mode'
          />
          <input
            type='number'
            value={newRollout}
            onChange={(e) => setNewRollout(Number(e.target.value))}
            placeholder='20'
          />
          <select value={newEnv} onChange={(e) => setNewEnv(e.target.value as "DEVELOPMENT" | "STAGING" | "PRODUCTION")}>
            <option value={"DEVELOPMENT"}>Development</option>
            <option value={"STAGING"}>Staging</option>
            <option value={"PRODUCTION"}>Production</option>
          </select>
          <button type='submit'>Create Flag</button>
        </form>
        <ul>
          {flags.map((flag) => (
            <li key={flag.id}>
              <strong>{flag.name}</strong>
              ({flag.key}) - {flag.environment} - {flag.rolloutPercentage}% - {" "}
              {flag.enabled ? "ON" : "OFF"}
              <button onClick={() => {
                handleToggle(flag.id)
              }}>Toggle</button>
              <button onClick={() => {
                handleDelete(flag.id)
              }}>Delete</button>
            </li>
          ))}
        </ul>
        <button onClick={() => { localStorage.removeItem("token"); setToken(null); }}>Logout</button>

        <form onSubmit={handleCreateProject}>
          <input
            type='text'
            value={projectName}
            onChange={(e) => setProjectName(e.target.value)}
            placeholder='Enter name'
          />
          <input
            type='text'
            value={projectDesc}
            onChange={(e) => setProjectDesc(e.target.value)}
            placeholder='Enter description'
          />
          <button type='submit'>Create projects</button>
        </form>
        <ul>
          {projects.map((project) => (
            <li key={project.id}>
              <strong>{project.name}</strong>
              <p>{project.description}</p>
            </li>
          ))}
        </ul>

        <form onSubmit={handleEvaluate}>
          <input
            type='text'
            value={evalKey}
            onChange={(e) => setEvalKey(e.target.value)}
            placeholder='eval id'
          />
          <input
            type='text'
            value={evalUserId}
            onChange={(e) => setEvalUserId(e.target.value)}
            placeholder='Eval userid'
          />
          <button type='submit'>Submit eval</button>
        </form>

        {evalResult != null && <p>Result: {evalResult ? "ENABLED" : "DISABLED"}</p>}

        <ul>
          {auditLogs.map((logs) => (
            <li key={logs.id}>
              Action: {logs.action}
              FlagKey: {logs.flagKey}
              Details: {logs.details}
              Created: {logs.createdAt}
            </li>
          ))}
        </ul>
      </div>
    )
  }

  return (<>
    <form onSubmit={handleLogin}>
      <input
        type='text'
        value={username}
        onChange={(e) => setUsername(e.target.value)}
        placeholder='Username'
      />
      <input
        type='password'
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder='Password'
      />

      <button type='submit'>{isRegister ? "Switch to Login" : "Switch to Register"}</button>
      <button type='button' onClick={() => setIsRegister(isRegister)}>{isRegister ? "Switch to Register" : "Switch to login"}</button>
      {message && <p>{message}</p>}
      {error && <p>{error}</p>}
    </form>

  </>);
}

export default App
