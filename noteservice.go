package main

import (
	"os"
	"path/filepath"
	"sort"
)

type NoteService struct {
	notesDir string
}

func NewNoteService() *NoteService {
	home, _ := os.UserHomeDir()
	notesDir := filepath.Join(home, ".notepad")
	os.MkdirAll(notesDir, 0755)
	return &NoteService{notesDir: notesDir}
}

type Note struct {
	Name string `json:"name"`
	Path string `json:"path"`
}

func (s *NoteService) ListNotes() []Note {
	entries, err := os.ReadDir(s.notesDir)
	if err != nil {
		return []Note{}
	}
	notes := []Note{}
	for _, e := range entries {
		if !e.IsDir() && filepath.Ext(e.Name()) == ".md" {
			notes = append(notes, Note{
				Name: e.Name(),
				Path: filepath.Join(s.notesDir, e.Name()),
			})
		}
	}
	sort.Slice(notes, func(i, j int) bool {
		return notes[i].Name < notes[j].Name
	})
	return notes
}

func (s *NoteService) OpenNote(path string) string {
	data, err := os.ReadFile(path)
	if err != nil {
		return ""
	}
	return string(data)
}

func (s *NoteService) SaveNote(path, content string) error {
	return os.WriteFile(path, []byte(content), 0644)
}

func (s *NoteService) CreateNote(name string) (Note, error) {
	if filepath.Ext(name) != ".md" {
		name += ".md"
	}
	path := filepath.Join(s.notesDir, name)
	if _, err := os.Stat(path); err == nil {
		return Note{}, os.ErrExist
	}
	os.WriteFile(path, []byte(""), 0644)
	return Note{Name: name, Path: path}, nil
}

func (s *NoteService) DeleteNote(path string) error {
	return os.Remove(path)
}

func (s *NoteService) NotesDir() string {
	return s.notesDir
}
