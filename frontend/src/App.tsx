import React, { useEffect, useState } from 'react'
import type { FeatureFlag } from './types/FeatureFlag';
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

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    const res = await fetch("http://localhost:8081/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });

    if (res.ok) {
      const jwt = await res.text();
      localStorage.setItem("token", jwt);
      setToken(jwt);
    } else {
      setError("Invalid Username or Password");
    }

  }

  async function fetchFlags(authToken: string) {
    const res = await fetch("http://localhost:8081/api/flags", {
      headers: { Authorization: `Bearer ${authToken}` },
    });

    if (res.ok) {
      const data: FeatureFlag[] = await res.json();
      setFlags(data);
    }
  }

  async function handleToggle(id: number) {
    const res = await fetch(`http://localhost:8081/api/flags/${id}/toggle`, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${token}` },
    })

    if (res.ok) {
      fetchFlags(token!);
    }
  }

  async function handleDelete(id: number) {
    const res = await fetch(`http://localhost:8081/api/flags/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    })

    if (res.ok) {
      fetchFlags(token!);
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
      fetchFlags(token!);
    }
  }

  useEffect(() => {
    if (token) {
      fetchFlags(token);
    }
  }, [token])

  if (token) {
    return (
      <div>
        <h1>Launch pilot dashboard</h1>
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
          <select onChange={(e) => setNewEnv(e.target.value as "DEVELOPMENT" | "STAGING" | "PRODUCTION")}>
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

      <button type='submit'>Login</button>
    </form>
    {error && <p>{error}</p>}
  </>);
}

export default App
