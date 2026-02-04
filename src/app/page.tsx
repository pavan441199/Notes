'use client'

import { useState } from 'react'

export default function Home() {
  const [notes, setNotes] = useState([])
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState([])
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  const createNote = async () => {
    setLoading(true)
    setMessage('')
    
    try {
      const response = await fetch('/api/notes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ title, content }),
      })

      const data = await response.json()
      
      if (response.ok) {
        setMessage('Note created successfully!')
        setTitle('')
        setContent('')
        fetchNotes()
      } else {
        setMessage(`Error: ${data.error}`)
      }
    } catch (error) {
      setMessage('Failed to create note')
    }
    
    setLoading(false)
  }

  const fetchNotes = async () => {
    try {
      const response = await fetch('/api/notes')
      const data = await response.json()
      setNotes(data)
    } catch (error) {
      console.error('Failed to fetch notes:', error)
    }
  }

  const searchNotes = async () => {
    if (!searchQuery.trim()) {
      setMessage('Please enter a search query')
      return
    }

    setLoading(true)
    setMessage('')
    
    try {
      const response = await fetch(`/api/notes/search?q=${encodeURIComponent(searchQuery)}`)
      const data = await response.json()
      
      if (response.ok) {
        setSearchResults(data.notes)
        setMessage(`Found ${data.count} results for "${data.query}"`)
      } else {
        setMessage(`Error: ${data.error}`)
        setSearchResults([])
      }
    } catch (error) {
      setMessage('Failed to search notes')
      setSearchResults([])
    }
    
    setLoading(false)
  }

  const updateNote = async (id: string, newTitle: string, newContent: string) => {
    try {
      const response = await fetch(`/api/notes/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ title: newTitle, content: newContent }),
      })

      const data = await response.json()
      
      if (response.ok) {
        setMessage('Note updated successfully!')
        fetchNotes()
      } else {
        setMessage(`Error: ${data.error}`)
      }
    } catch (error) {
      setMessage('Failed to update note')
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold text-center mb-8 text-gray-800">
          Notes Management API
        </h1>
        
        {message && (
          <div className={`mb-6 p-4 rounded-lg border ${
            message.includes('Error') || message.includes('Failed') 
              ? 'bg-red-50 border-red-200 text-red-800' 
              : 'bg-green-50 border-green-200 text-green-800'
          }`}>
            {message}
          </div>
        )}

        {/* Create Note Section */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h2 className="text-2xl font-semibold mb-4 text-gray-700">Create New Note</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Title *
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter note title"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Content *
              </label>
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows={3}
                placeholder="Enter note content"
              />
            </div>
            <button
              onClick={createNote}
              disabled={loading || !title.trim() || !content.trim()}
              className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Creating...' : 'Create Note'}
            </button>
          </div>
        </div>

        {/* Search Section */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h2 className="text-2xl font-semibold mb-4 text-gray-700">Search Notes</h2>
          <div className="flex gap-2">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && searchNotes()}
              className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Search in title and content..."
            />
            <button
              onClick={searchNotes}
              disabled={loading}
              className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 disabled:opacity-50"
            >
              Search
            </button>
          </div>
        </div>

        {/* Search Results */}
        {searchResults.length > 0 && (
          <div className="bg-white rounded-lg shadow-md p-6 mb-8">
            <h3 className="text-xl font-semibold mb-4 text-gray-700">Search Results</h3>
            <div className="space-y-3">
              {searchResults.map((note: any) => (
                <div key={note.id} className="border border-gray-200 rounded-lg p-4">
                  <h4 className="font-semibold text-gray-800">{note.title}</h4>
                  <p className="text-gray-600 mt-1">{note.content}</p>
                  <p className="text-xs text-gray-400 mt-2">
                    Updated: {new Date(note.updatedAt).toLocaleString()}
                    {note.relevanceScore && (
                      <span className="ml-2 text-green-600">
                        Relevance: {note.relevanceScore}
                      </span>
                    )}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* All Notes Section */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-semibold text-gray-700">All Notes</h2>
            <button
              onClick={fetchNotes}
              className="bg-gray-600 text-white px-3 py-1 rounded-md hover:bg-gray-700 text-sm"
            >
              Refresh
            </button>
          </div>
          
          {notes.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No notes yet. Create your first note above!</p>
          ) : (
            <div className="space-y-3">
              {notes.map((note: any) => (
                <div key={note.id} className="border border-gray-200 rounded-lg p-4">
                  <h4 className="font-semibold text-gray-800">{note.title}</h4>
                  <p className="text-gray-600 mt-1">{note.content}</p>
                  <p className="text-xs text-gray-400 mt-2">
                    Created: {new Date(note.createdAt).toLocaleString()} | 
                    Updated: {new Date(note.updatedAt).toLocaleString()}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* API Documentation */}
        <div className="bg-white rounded-lg shadow-md p-6 mt-8">
          <h2 className="text-2xl font-semibold mb-4 text-gray-700">API Endpoints</h2>
          <div className="space-y-4 text-sm">
            <div className="border-l-4 border-blue-500 pl-4">
              <p className="font-mono font-semibold">POST /api/notes</p>
              <p className="text-gray-600">Create a new note (rate limited: 5/minute)</p>
            </div>
            <div className="border-l-4 border-green-500 pl-4">
              <p className="font-mono font-semibold">GET /api/notes</p>
              <p className="text-gray-600">Get all notes sorted by most recently updated</p>
            </div>
            <div className="border-l-4 border-yellow-500 pl-4">
              <p className="font-mono font-semibold">PUT /api/notes/:id</p>
              <p className="text-gray-600">Update a note (partial updates allowed)</p>
            </div>
            <div className="border-l-4 border-purple-500 pl-4">
              <p className="font-mono font-semibold">GET /api/notes/search?q=query</p>
              <p className="text-gray-600">Search notes with intelligent matching</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}