# RoadMap AI 🗺️

**Generate the perfect learning roadmap for any topic using Groq AI.**

RoadMap AI is a modern, full-stack web application that leverages Groq's Llama 3.3 70B Versatile model to generate structured, phase-by-phase learning roadmaps. Simply enter a topic, and the AI produces a complete beginner-to-advanced curriculum with checkable items, persistent progress via localStorage, and multiple export options.

---

## ✨ Features

| Feature | Description |
|---|---|
| **AI-Powered Roadmaps** | Generates structured learning paths from beginner to mastery |
| **Dark Glassmorphism UI** | Modern, visually stunning dark theme with glass effects |
| **Persistent Progress** | Saves roadmap and checkbox states to localStorage |
| **Checkable Items** | Track your progress with smooth animated checkboxes |
| **Copy as Markdown** | Copy the roadmap in Markdown format with progress indicators |
| **Export as JSON** | Download your roadmap as a JSON file |
| **Responsive Design** | Works beautifully on desktop, tablet, and mobile |
| **Toast Notifications** | Elegant, non-intrusive notifications for all actions |
| **Keyboard Shortcuts** | `Ctrl+Enter` / `Cmd+Enter` to generate a roadmap |
| **Error Handling** | Graceful error handling with user-friendly messages |

---

## 🚀 Quick Start

### Prerequisites

- [Node.js](https://nodejs.org/) (v18 or newer)
- [npm](https://www.npmjs.com/)
- A Groq API key (free tier available at https://console.groq.com)

### 1. Clone & Navigate

```bash
cd roadmap-ai
```

### 2. Install Backend Dependencies

```bash
cd backend
npm install
```

### 3. Configure Environment

The `.env` file is pre-configured with an API key. To use your own:

```bash
# Edit backend/.env
GROQ_API_KEY=your_groq_api_key_here
PORT=3001
```

> **Get a Groq API key:** Visit [GroqCloud Console](https://console.groq.com) and sign up for free access.

### 4. Start the Backend

```bash
cd backend
npm start
```

The server starts at `http://localhost:3001`. You'll see:
```
🚀 RoadMap AI Backend running at http://localhost:3001
📡 API endpoint: POST http://localhost:3001/api/generate-roadmap
```

### 5. Open the Frontend

Open `frontend/index.html` in any modern browser.

> **Tip:** For the best experience, serve via a local server (e.g., VS Code Live Server, `python -m http.server`, or `npx serve frontend`).

---

## 📁 Project Structure

```
roadmap-ai/
│
├── backend/                  # Express.js API server
│   ├── server.js             # Entry point, middleware, routes
│   ├── package.json          # Dependencies
│   ├── .env                  # Environment variables
│   ├── routes/
│   │   └── roadmap.js        # Route definitions
│   ├── controllers/
│   │   └── roadmapController.js  # Request handling & validation
│   └── services/
│       └── nvidiaService.js  # NVIDIA API communication
│
├── frontend/                 # Static client application
│   ├── index.html            # Main HTML page
│   ├── style.css             # Dark glassmorphism styles
│   └── script.js             # Application logic
│
└── README.md                 # This file
```

---

## 🧠 How It Works

1. **User enters a topic** (e.g., "Python", "Machine Learning")
2. **Frontend sends a POST request** to `/api/generate-roadmap`
3. **Backend forwards to NVIDIA API** with a specialized system prompt
4. **AI generates a structured JSON roadmap** organized into learning phases
5. **Frontend renders the roadmap** with interactive checkboxes
6. **Progress is saved automatically** to localStorage

### API Endpoint

```
POST /api/generate-roadmap
Content-Type: application/json

{
  "topic": "JavaScript"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "title": "JavaScript",
    "roadmap": [
      { "phase": 1, "name": "Fundamentals", "items": [...] },
      { "phase": 2, "name": "Intermediate", "items": [...] }
    ]
  }
}
```

---

## 🎨 Design

- **Dark Theme:** Reduces eye strain and looks modern
- **Glassmorphism:** Frosted glass cards with subtle borders
- **Smooth Animations:** Fade-in, slide-up, and hover transitions
- **Responsive:** Fluid layout adapts to all screen sizes
- **Accessible:** Semantic HTML, ARIA labels, keyboard navigation

---

## 🔮 Future Improvements

- [ ] User authentication and cloud progress sync
- [ ] Multiple roadmap history and comparison
- [ ] Export as PDF or image
- [ ] Share roadmaps via URL
- [ ] AI follow-up questions for deeper dives
- [ ] Estimated completion time per phase
- [ ] Resource links for each topic item
- [ ] Dark/light theme toggle
- [ ] PWA support for offline access

---

## 📄 License

MIT — Free to use, modify, and distribute.

---

## 🙏 Acknowledgments

- **Groq** for the powerful Llama 3.3 70B Versatile model
- **Built with:** HTML, CSS, JavaScript, Node.js, Express.js
