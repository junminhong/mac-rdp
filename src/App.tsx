import { useState, useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";
import { appLocalDataDir, join } from "@tauri-apps/api/path";
import { Stronghold } from "@tauri-apps/plugin-stronghold";
import { Plus, MonitorPlay, Trash2, Server } from "lucide-react";
import { v4 as uuidv4 } from "uuid";
import "./App.css";

type Connection = {
  id: string;
  name: string;
  host: string;
  user: string;
  pass: string;
  domain: string;
  resolution: string;
  colorDepth: string;
  shareClipboard: boolean;
  audio: string;
  uiScale: string;
};

const DEFAULT_CONN: Connection = {
  id: "",
  name: "New Connection",
  host: "",
  user: "",
  pass: "",
  domain: "",
  resolution: "dynamic",
  colorDepth: "32",
  shareClipboard: true,
  audio: "local",
  uiScale: "100",
};

export default function App() {
  const [connections, setConnections] = useState<Connection[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  
  const [status, setStatus] = useState<{type: 'idle'|'loading'|'success'|'error', msg: string}>({type: 'idle', msg: ''});

  // Load from persistent local file via Stronghold
  useEffect(() => {
    async function loadData() {
      try {
        const vaultPath = await join(await appLocalDataDir(), ".macRdpVault.hold");
        const stronghold = await Stronghold.load(vaultPath, "mac_rdp_secure_vault_123");
        let client;
        try {
          client = await stronghold.loadClient("main_client");
        } catch {
          client = await stronghold.createClient("main_client");
        }
        
        const store = client.getStore();
        const saved = await store.get("connections_data");
        
        if (saved && saved.length > 0) {
          const jsonString = new TextDecoder().decode(new Uint8Array(saved));
          const parsed = JSON.parse(jsonString);
          // Map older objects dynamically
          const migrated = parsed.map((c: any) => ({ ...DEFAULT_CONN, ...c }));
          setConnections(migrated);
          if (migrated.length > 0) setActiveId(migrated[0].id);
        }
      } catch (e) {
        console.error("Failed to load connections from stronghold", e);
      }
      setIsLoaded(true);
    }
    loadData();
  }, []);

  // Save via Stronghold whenever connections change (Debounced to avoid lag)
  useEffect(() => {
    if (!isLoaded) return;

    // Set a debounce timeout to avoid hitting Stronghold on every single keystroke
    const timeoutId = setTimeout(() => {
      async function saveData() {
        try {
          const vaultPath = await join(await appLocalDataDir(), ".macRdpVault.hold");
          // Stronghold.load invokes Argon2 hashing which is computationally heavy
          const stronghold = await Stronghold.load(vaultPath, "mac_rdp_secure_vault_123");
          let client;
          try {
            client = await stronghold.loadClient("main_client");
          } catch {
            client = await stronghold.createClient("main_client");
          }
          const store = client.getStore();
          
          const jsonString = JSON.stringify(connections);
          const bytesArray = Array.from(new TextEncoder().encode(jsonString));
          
          await store.insert("connections_data", bytesArray);
          await stronghold.save();
        } catch (e) {
          console.error("Failed to save connections to stronghold", e);
        }
      }
      saveData();
    }, 500); // 500ms delay after you stop typing

    return () => clearTimeout(timeoutId);
  }, [connections, isLoaded]);

  const activeConn = connections.find(c => c.id === activeId) || DEFAULT_CONN;

  const handleCreate = () => {
    const newConn = { ...DEFAULT_CONN, id: uuidv4(), name: "Untitled Connection" };
    setConnections([...connections, newConn]);
    setActiveId(newConn.id);
    setStatus({type: 'idle', msg: ''});
  };

  const handleDelete = (id: string) => {
    const filtered = connections.filter(c => c.id !== id);
    setConnections(filtered);
    if (activeId === id) {
      setActiveId(filtered.length > 0 ? filtered[0].id : null);
    }
  };

  const updateActive = (changes: Partial<Connection>) => {
    if (!activeId) return;
    setConnections(conns => conns.map(c => c.id === activeId ? { ...c, ...changes } : c));
  };

  const handleConnect = async () => {
    if (!activeConn.host) {
      setStatus({ type: 'error', msg: 'Host/IP is required' });
      return;
    }
    setStatus({ type: 'loading', msg: 'Connecting...' });
    try {
      const msg = await invoke<string>("connect_rdp", { config: activeConn });
      setStatus({ type: 'success', msg });
    } catch (err: any) {
      setStatus({ type: 'error', msg: String(err) });
    }
  };

  return (
    <div id="app-layout">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-header">
          <h2>Connections</h2>
          <button className="new-btn" onClick={handleCreate} title="New Connection">
            <Plus size={18} />
          </button>
        </div>
        <div className="connection-list">
          {connections.length === 0 ? (
            <div className="empty-sidebar">No connections yet.<br/>Click + to add one.</div>
          ) : (
            connections.map(c => (
              <div 
                key={c.id} 
                className={`connection-item ${c.id === activeId ? 'active' : ''}`}
                onClick={() => { setActiveId(c.id); setStatus({type: 'idle', msg: ''}); }}
              >
                <div className="conn-name">{c.name}</div>
                <div className="conn-host">{c.host || 'No Host'}</div>
              </div>
            ))
          )}
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        {!activeId ? (
          <div className="empty-state">
            <MonitorPlay strokeWidth={1} />
            <h2>Select or Create a Connection</h2>
            <p>Your connections are securely saved locally.</p>
          </div>
        ) : (
          <>
            <div className="top-bar">
              <div className="main-title">
                <input 
                  value={activeConn.name} 
                  onChange={e => updateActive({name: e.target.value})}
                  placeholder="Connection Name"
                />
              </div>
              <div className="top-actions">
                <button className="delete-btn" onClick={() => handleDelete(activeConn.id)} title="Delete">
                  <Trash2 size={18} />
                </button>
                <button 
                  className="connect-btn" 
                  onClick={handleConnect}
                  disabled={status.type === 'loading'}
                >
                  <Server size={18} /> 
                  {status.type === 'loading' ? 'Starting...' : 'Connect'}
                </button>
              </div>
            </div>

            <div className="form-container">
              {status.msg && (
                <div className={`alert ${status.type}`}>
                  {status.msg}
                </div>
              )}

              <div className="section-title">Credentials & Target</div>
              <div className="form-grid">
                <div className="form-group">
                  <label>Host / IP</label>
                  <input value={activeConn.host} onChange={e => updateActive({host: e.target.value})} placeholder="example.com or 192.168.1.50" />
                </div>
                <div className="form-group">
                  <label>Domain</label>
                  <input value={activeConn.domain} onChange={e => updateActive({domain: e.target.value})} placeholder="Optional (e.g. CORP)" />
                </div>
                <div className="form-group">
                  <label>Username</label>
                  <input value={activeConn.user} onChange={e => updateActive({user: e.target.value})} placeholder="Administrator" />
                </div>
                <div className="form-group">
                  <label>Password</label>
                  <input type="password" value={activeConn.pass} onChange={e => updateActive({pass: e.target.value})} placeholder="••••••••" />
                </div>
              </div>

              <div className="section-title">Display & Experience</div>
              <div className="form-grid">
                <div className="form-group">
                  <label>Resolution</label>
                  <select value={activeConn.resolution} onChange={e => updateActive({resolution: e.target.value})}>
                    <option value="dynamic">Dynamic (Resizable Window)</option>
                    <option value="fullscreen">Full Screen</option>
                    <option value="1920x1080">1920 x 1080</option>
                    <option value="1280x720">1280 x 720</option>
                    <option value="1024x768">1024 x 768</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>UI Scale (High DPI)</label>
                  <select value={activeConn.uiScale || "100"} onChange={e => updateActive({uiScale: e.target.value})}>
                    <option value="100">100% (Normal)</option>
                    <option value="125">125%</option>
                    <option value="150">150% (Recommend for Retina)</option>
                    <option value="175">175%</option>
                    <option value="200">200%</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Color Depth</label>
                  <select value={activeConn.colorDepth} onChange={e => updateActive({colorDepth: e.target.value})}>
                    <option value="32">32-bit (Highest Quality)</option>
                    <option value="16">16-bit (Faster)</option>
                    <option value="8">8-bit (Low Bandwidth)</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Audio Redirection</label>
                  <select value={activeConn.audio} onChange={e => updateActive({audio: e.target.value})}>
                    <option value="local">Play on this Mac</option>
                    <option value="remote">Leave on Remote Computer</option>
                    <option value="none">Mute Audio</option>
                  </select>
                </div>
              </div>
              
              <div className="form-group" style={{marginTop: '1.2rem'}}>
                  <label className="checkbox-group">
                    <input 
                      type="checkbox" 
                      checked={activeConn.shareClipboard} 
                      onChange={e => updateActive({shareClipboard: e.target.checked})} 
                    />
                    Share Clipboard (Copy/Paste)
                  </label>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
