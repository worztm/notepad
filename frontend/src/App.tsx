import { useState, useEffect, useCallback, useRef } from 'react'
import './App.css'
import { NoteService } from '../bindings/changeme'
import type { Note } from '../bindings/changeme/models'

function App() {
  const [notes, setNotes] = useState<Note[]>([])
  const [activeNote, setActiveNote] = useState<Note | null>(null)
  const [content, setContent] = useState('')
  const [saving, setSaving] = useState(false)
  const [showNewInput, setShowNewInput] = useState(false)
  const [newName, setNewName] = useState('')
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const loadNotes = useCallback(async () => {
    const list = await NoteService.ListNotes()
    setNotes(list)
  }, [])

  useEffect(() => { loadNotes() }, [loadNotes])

  const selectNote = async (note: Note) => {
    if (activeNote && content !== '') {
      await NoteService.SaveNote(activeNote.path, content)
    }
    setActiveNote(note)
    const text = await NoteService.OpenNote(note.path)
    setContent(text)
  }

  const handleSave = useCallback(async () => {
    if (!activeNote) return
    setSaving(true)
    await NoteService.SaveNote(activeNote.path, content)
    setSaving(false)
    setTimeout(() => setSaving(false), 800)
  }, [activeNote, content])

  useEffect(() => {
    if (!activeNote) return
    if (saveTimer.current) clearTimeout(saveTimer.current)
    saveTimer.current = setTimeout(() => {
      handleSave()
    }, 600)
    return () => {
      if (saveTimer.current) clearTimeout(saveTimer.current)
    }
  }, [content, activeNote, handleSave])

  const handleNewNote = async () => {
    if (!newName.trim()) return
    try {
      const note = await NoteService.CreateNote(newName.trim())
      setNotes(prev => [...prev, note].sort((a, b) => a.name.localeCompare(b.name)))
      setNewName('')
      setShowNewInput(false)
      selectNote(note)
    } catch {
      setShowNewInput(false)
      setNewName('')
    }
  }

  const handleDelete = async (e: React.MouseEvent, note: Note) => {
    e.stopPropagation()
    await NoteService.DeleteNote(note.path)
    if (activeNote?.path === note.path) {
      setActiveNote(null)
      setContent('')
    }
    loadNotes()
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && showNewInput) {
      handleNewNote()
    }
    if (e.key === 'Escape' && showNewInput) {
      setShowNewInput(false)
      setNewName('')
    }
  }

  const formatCount = content.length > 0
    ? `${content.split(/\s+/).filter(Boolean).length} words · ${content.length} chars`
    : ''

  return (
    <div className="app">
      <div className="sidebar">
        <div className="sidebar-header">
          <div>
            <h1>Notepad</h1>
            <span>{notes.length} {notes.length === 1 ? 'note' : 'notes'}</span>
          </div>
          <button className="new-note-btn" onClick={() => setShowNewInput(!showNewInput)} title="New note">
            +
          </button>
        </div>

        {showNewInput && (
          <div className="new-note-form">
            <input
              autoFocus
              type="text"
              placeholder="Note name..."
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              onKeyDown={handleKeyDown}
              onBlur={() => { setShowNewInput(false); setNewName('') }}
            />
          </div>
        )}

        <div className="note-list">
          {notes.length === 0 && (
            <div className="empty-notes">
              No notes yet.<br />
              Click + to create one.
            </div>
          )}
          {notes.map((note) => (
            <div
              key={note.path}
              className={`note-item ${activeNote?.path === note.path ? 'active' : ''}`}
              onClick={() => selectNote(note)}
            >
              <span className="note-icon">{'\u{1F4C4}'}</span>
              <span className="note-name">{note.name.replace('.md', '')}</span>
              <button className="delete-btn" onClick={(e) => handleDelete(e, note)} title="Delete">
                {'\u2715'}
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="main">
        {activeNote ? (
          <>
            <div className="main-header">
              <h2>{activeNote.name.replace('.md', '')}</h2>
              <span className={`save-indicator ${!saving && content ? 'saved' : ''}`}>
                {saving ? 'Saving...' : content ? 'Saved' : ''}
              </span>
            </div>
            <div className="editor">
              <textarea
                ref={textareaRef}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Start writing..."
                spellCheck={false}
              />
            </div>
            <div className="main-header" style={{ borderTop: '1px solid #1e1e1e', borderBottom: 'none' }}>
              <span className="save-indicator">{formatCount}</span>
            </div>
          </>
        ) : (
          <div className="no-note">
            <span>{'\u{1F4DD}'}</span>
            <p>Select a note or create a new one</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default App
