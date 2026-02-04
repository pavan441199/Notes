# Notes Management API

A professional REST API for managing notes with intelligent search capabilities, built with Next.js 16, TypeScript, and Prisma.

## Features

- **CRUD Operations**: Create, read, and update notes
- **Intelligent Search**: Advanced search with relevance scoring and partial matching
- **Rate Limiting**: 5 note creations per minute per IP
- **Data Validation**: Comprehensive input validation and sanitization
- **Professional Error Handling**: Meaningful error messages and proper HTTP status codes

## API Endpoints

### 1. Create a Note
```
POST /api/notes
```

**Request Body:**
```json
{
  "title": "Meeting Notes",
  "content": "Discussed hiring plan and deadlines"
}
```

**Rules:**
- `title` is required and must be a non-empty string
- `content` is required and must be a non-empty string
- Extra spaces are trimmed automatically
- Empty strings ("   ") are rejected

**Response:**
```json
{
  "id": "clx123...",
  "title": "Meeting Notes",
  "content": "Discussed hiring plan and deadlines",
  "createdAt": "2026-01-15T10:30:00.000Z",
  "updatedAt": "2026-01-15T10:30:00.000Z"
}
```

**Rate Limiting:** Maximum 5 note creations per minute per IP address

---

### 2. Get All Notes
```
GET /api/notes
```

**Response:**
```json
[
  {
    "id": "clx123...",
    "title": "Meeting Notes",
    "content": "Discussed hiring plan and deadlines",
    "createdAt": "2026-01-15T10:30:00.000Z",
    "updatedAt": "2026-01-15T10:30:00.000Z"
  }
]
```

**Features:**
- Returns list of all notes
- Sorted by most recently updated first
- Empty array returned if no notes exist

---

### 3. Update a Note
```
PUT /api/notes/:id
```

**Request Body (Partial Updates Supported):**
```json
{
  "title": "Updated Meeting Notes"
}
```
or
```json
{
  "content": "Updated content about hiring plan"
}
```
or
```json
{
  "title": "Updated Meeting Notes",
  "content": "Updated content about hiring plan"
}
```

**Rules:**
- Partial updates allowed (only send fields you want to change)
- If update doesn't change anything → returns meaningful response
- `updatedAt` is automatically updated
- Empty strings are rejected

**No Changes Response:**
```json
{
  "message": "No changes detected. Note remains unchanged.",
  "note": { ...existing note data... }
}
```

**Successful Update Response:**
```json
{
  "message": "Note updated successfully",
  "note": {
    "id": "clx123...",
    "title": "Updated Meeting Notes",
    "content": "Discussed hiring plan and deadlines",
    "createdAt": "2026-01-15T10:30:00.000Z",
    "updatedAt": "2026-01-15T10:35:00.000Z"
  }
}
```

---

### 4. Search Notes
```
GET /api/notes/search?q=meeting
```

**Rules:**
- Searches in both title and content
- Case-insensitive matching
- Ignores extra spaces
- Supports partial word matching ("Meet" matches "meeting")
- Empty query returns error
- Results ranked by relevance score

**Response:**
```json
{
  "query": "meeting",
  "count": 2,
  "notes": [
    {
      "id": "clx123...",
      "title": "Meeting Notes",
      "content": "Discussed hiring plan and deadlines",
      "createdAt": "2026-01-15T10:30:00.000Z",
      "updatedAt": "2026-01-15T10:30:00.000Z",
      "relevanceScore": 100
    }
  ]
}
```

**Relevance Scoring:**
- Exact title match: 100 points
- Title contains query: 50 points
- Content contains query: 25 points
- Partial word matching in title: 10 points per match
- Partial word matching in content: 5 points per match

## Technology Stack

- **Framework**: Next.js 16 with App Router
- **Language**: TypeScript 5
- **Database**: SQLite with Prisma ORM
- **Styling**: Tailwind CSS
- **Validation**: Custom validation functions

## Error Handling

All endpoints return proper HTTP status codes and meaningful error messages:

- `200` - Success
- `201` - Created successfully
- `400` - Bad Request (validation errors)
- `404` - Not Found
- `429` - Rate Limit Exceeded
- `500` - Internal Server Error

**Error Response Format:**
```json
{
  "error": "Descriptive error message"
}
```

## Rate Limiting

- **Endpoint**: POST /api/notes only
- **Limit**: 5 requests per minute per IP address
- **Response**: HTTP 429 with error message when exceeded
- **Implementation**: In-memory rate limiter with automatic cleanup

## Setup Instructions

1. **Install dependencies:**
   ```bash
   bun install
   ```

2. **Set up database:**
   ```bash
   bun run db:push
   ```

3. **Start development server:**
   ```bash
   bun run dev
   ```

4. **Access the API:**
   - API endpoints: `http://localhost:3000/api/notes`
   - Interactive demo: `http://localhost:3000`

## Testing the API

### Create a Note
```bash
curl -X POST http://localhost:3000/api/notes \
  -H "Content-Type: application/json" \
  -d '{"title":"Meeting Notes","content":"Discussed hiring plan and deadlines"}'
```

### Get All Notes
```bash
curl http://localhost:3000/api/notes
```

### Update a Note
```bash
curl -X PUT http://localhost:3000/api/notes/YOUR_NOTE_ID \
  -H "Content-Type: application/json" \
  -d '{"title":"Updated Meeting Notes"}'
```

### Search Notes
```bash
curl "http://localhost:3000/api/notes/search?q=meeting"
```

## Project Structure

```
src/
├── app/
│   ├── api/
│   │   └── notes/
│   │       ├── route.ts          # GET /notes, POST /notes
│   │       ├── [id]/route.ts     # PUT /notes/:id
│   │       └── search/route.ts   # GET /notes/search
│   └── page.tsx                  # Interactive demo
├── lib/
│   └── db.ts                     # Prisma database client
└── ...

prisma/
└── schema.prisma                 # Database schema
```

## Key Features Demonstrated

1. **Professional API Design**: RESTful endpoints with proper HTTP methods
2. **Data Validation**: Comprehensive input sanitization and validation
3. **Error Handling**: Meaningful error messages and appropriate status codes
4. **Rate Limiting**: Protects against abuse with IP-based limiting
5. **Intelligent Search**: Relevance-based search with partial matching
6. **Type Safety**: Full TypeScript implementation
7. **Database Integration**: Prisma ORM with SQLite
8. **Modern Framework**: Next.js 16 with App Router

This API demonstrates professional backend development skills suitable for production environments.