import React, { useState, useEffect, useCallback } from 'react';
import ReactMarkdown from 'react-markdown';
import { FileText, Save, Check, Loader2, BookOpen, AlertCircle } from 'lucide-react';
import './index.css';

const API_BASE = 'http://localhost:3001/api/files';

function App() {
  const [files, setFiles] = useState([]);
  const [activeFile, setActiveFile] = useState(null);
  const [content, setContent] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState(null); // 'saving', 'saved', 'error'
  const [error, setError] = useState(null);

  // Fetch file list
  useEffect(() => {
    fetch(API_BASE)
      .then(res => res.json())
      .then(data => {
        setFiles(data);
        if (data.length > 0) {
          loadContent(data[0]);
        } else {
          setIsLoading(false);
        }
      })
      .catch(err => {
        console.error("Failed to load files", err);
        setError("Could not connect to backend server. Make sure it's running.");
        setIsLoading(false);
      });
  }, []);

  const loadContent = useCallback((filename) => {
    setIsLoading(true);
    setActiveFile(filename);
    setSaveStatus(null);
    fetch(`${API_BASE}/${filename}`)
      .then(res => res.json())
      .then(data => {
        setContent(data.content);
        setIsLoading(false);
      })
      .catch(err => {
        console.error("Failed to load content", err);
        setError(`Failed to load ${filename}`);
        setIsLoading(false);
      });
  }, []);

  const handleSave = async () => {
    if (!activeFile) return;
    
    setIsSaving(true);
    setSaveStatus('saving');
    
    try {
      const response = await fetch(`${API_BASE}/${activeFile}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content })
      });
      
      if (response.ok) {
        setSaveStatus('saved');
        setTimeout(() => setSaveStatus(null), 3000);
      } else {
        throw new Error('Save failed');
      }
    } catch (err) {
      console.error("Save error", err);
      setSaveStatus('error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleContentChange = (e) => {
    setContent(e.target.value);
    if (saveStatus === 'saved') setSaveStatus(null);
  };

  if (error) {
    return (
      <div className="app-container">
        <div className="glass-panel" style={{ padding: '2rem', margin: 'auto', textAlign: 'center', borderRadius: '12px' }}>
          <AlertCircle size={48} color="var(--accent)" style={{ marginBottom: '1rem' }} />
          <h2>Connection Error</h2>
          <p style={{ color: 'var(--text-secondary)', marginTop: '0.5rem' }}>{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="app-container">
      {/* Sidebar */}
      <div className="sidebar glass-panel">
        <div className="sidebar-header">
          <BookOpen size={20} color="var(--accent)" />
          <span>Writeups</span>
        </div>
        <ul className="file-list">
          {files.map(file => (
            <li 
              key={file} 
              className={`file-item ${activeFile === file ? 'active' : ''}`}
              onClick={() => {
                if (activeFile !== file) loadContent(file);
              }}
            >
              <FileText size={16} />
              <span>{file}</span>
            </li>
          ))}
          {files.length === 0 && !isLoading && (
            <div style={{ padding: '1rem', color: 'var(--text-secondary)', textAlign: 'center' }}>
              No markdown files found.
            </div>
          )}
        </ul>
      </div>

      {/* Main Workspace */}
      <div className="workspace glass-panel">
        <div className="toolbar">
          <div className="file-title">
            {activeFile && (
              <>
                <FileText size={18} color="var(--text-secondary)" />
                {activeFile}
              </>
            )}
          </div>
          
          {activeFile && (
            <button 
              className={`save-btn ${saveStatus === 'saved' ? 'saved' : ''} ${isSaving ? 'saving' : ''}`}
              onClick={handleSave}
              disabled={isSaving}
            >
              {isSaving ? (
                <><Loader2 size={16} className="spin" /> Saving...</>
              ) : saveStatus === 'saved' ? (
                <><Check size={16} /> Saved</>
              ) : (
                <><Save size={16} /> Save Changes</>
              )}
            </button>
          )}
        </div>

        <div className="editor-container">
          {isLoading ? (
            <div className="loader">
              <Loader2 size={24} className="spin" /> Loading content...
            </div>
          ) : (
            <>
              {/* Left Pane: Editor */}
              <div className="editor-pane">
                <textarea 
                  className="editor-input"
                  value={content}
                  onChange={handleContentChange}
                  spellCheck="false"
                  placeholder="Start writing..."
                />
              </div>

              {/* Right Pane: Live Preview */}
              <div className="preview-pane">
                <div className="preview-content">
                  <ReactMarkdown>{content}</ReactMarkdown>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
