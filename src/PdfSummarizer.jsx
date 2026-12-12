
import { useState } from 'react'
import './App.css'
import ChatAssistant from './ChatAssistant.jsx'

function App() {
  const [activeTool, setActiveTool] = useState(null)
  const [selectedFile, setSelectedFile] = useState(null)

  const tools = [
    { icon: '✦', name: 'AI Chat Assistant', desc: 'Chat with AI and get intelligent answers.', tag: 'POPULAR' },
    { icon: '📄', name: 'PDF Summarizer', desc: 'Turn lengthy documents into clear summaries.', tag: 'PRODUCTIVITY' },
    { icon: '⚡', name: 'Text Summarizer', desc: 'Summarize any text in seconds.', tag: 'SMART AI' },
    { icon: '👤', name: 'Resume Analyzer', desc: 'Analyze your resume and improve your profile.', tag: 'CAREER' },
    { icon: '✍️', name: 'AI Writer', desc: 'Create professional content effortlessly.', tag: 'CREATIVE' },
    { icon: '🎨', name: 'Image Generator', desc: 'Transform your imagination into visuals.', tag: 'CREATIVE' },
  ]

  const handleFileChange = (e) => {
    const file = e.target.files?.[0]

    if (!file) return

    if (file.type !== 'application/pdf') {
      alert('Please select a valid PDF file.')
      e.target.value = ''
      setSelectedFile(null)
      return
    }

    setSelectedFile(file)
  }

  const goBack = () => {
    setActiveTool(null)
    setSelectedFile(null)
  }

  // AI CHAT PAGE
  if (activeTool === 'chat') {
    return <ChatAssistant onBack={goBack} />
  }

  // PDF SUMMARIZER PAGE
  if (activeTool === 'pdf') {
    return (
      <div className="chat-page">
        <header className="chat-header">
          <button className="back-button" onClick={goBack}>
            ← Back to NEXUS AI
          </button>

          <div className="chat-brand">
            <span>✦</span> NEXUS AI
          </div>

          <div className="online-status">
            <span></span> PDF Summarizer
          </div>
        </header>

        <main className="chat-main">
          <div className="chat-welcome">
            <div className="chat-big-icon">📄</div>

            <span className="eyebrow">PRODUCTIVITY TOOL</span>

            <h1>
              PDF <span>Summarizer.</span>
            </h1>

            <p>
              Upload your document and turn lengthy content
              into clear, easy-to-understand summaries.
            </p>
          </div>

          <div className="pdf-upload-section">
            <label className="pdf-upload-box" htmlFor="pdf-file">
              <div className="pdf-upload-icon">📁</div>

              <h3>Upload your PDF</h3>

              <p>
                Click here to select a PDF document
              </p>

              <span className="pdf-upload-hint">
                PDF files only
              </span>

              <input
                id="pdf-file"
                type="file"
                accept=".pdf,application/pdf"
                onChange={handleFileChange}
                hidden
              />
            </label>

            {selectedFile && (
              <div className="pdf-selected-file">
                <span>📄</span>

                <div>
                  <strong>{selectedFile.name}</strong>
                  <small>
                    {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
                  </small>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedFile(null)}
                  aria-label="Remove selected PDF"
                >
                  ✕
                </button>
              </div>
            )}

            <button
              type="button"
              className="primary-button"
              disabled={!selectedFile}
              onClick={() => alert('PDF upload interface ready! Next step: connect the AI summarization backend.')}
            >
              Summarize PDF ↗
            </button>

            <p className="chat-disclaimer">
              NEXUS AI · AI-powered document summarization
            </p>
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className="app">
      <nav className="navbar">
        <a href="#" className="logo">
          <span className="logo-icon">✦</span>
          NEXUS<span>AI</span>
        </a>

        <div className="nav-links">
          <a href="#home">Home</a>
          <a href="#tools">AI Tools</a>
          <a href="#about">About</a>
        </div>

        <button
          className="nav-button"
          onClick={() => setActiveTool('chat')}
        >
          Get Started ↗
        </button>
      </nav>

      <main>
        <section className="hero" id="home">
          <div className="glow glow-one"></div>
          <div className="glow glow-two"></div>

          <div className="announcement">
            <span>✦</span> THE FUTURE OF INTELLIGENCE IS HERE
          </div>

          <h1>
            Your Ideas.<br />
            Our <span>Intelligence.</span>
          </h1>

          <p className="hero-description">
            Experience the power of artificial intelligence.
            Create, explore, analyze and achieve more with
            your all-in-one AI workspace.
          </p>

          <div className="hero-buttons">
            <a href="#tools" className="primary-button">
              Explore AI Tools <span>↗</span>
            </a>

            <a href="#about" className="secondary-button">
              Discover More
            </a>
          </div>

          <div className="hero-stats">
            <div>
              <strong>06+</strong>
              <small>AI Tools</small>
            </div>
            <div>
              <strong>24/7</strong>
              <small>Availability</small>
            </div>
            <div>
              <strong>∞</strong>
              <small>Possibilities</small>
            </div>
          </div>
        </section>

        <section className="tools-section" id="tools">
          <div className="section-heading">
            <span className="eyebrow">POWERFUL FEATURES</span>

            <h2>
              Everything you need.<br />
              <span>Powered by AI.</span>
            </h2>

            <p>
              Discover intelligent tools designed to make your work smarter and faster.
            </p>
          </div>

          <div className="tools-grid">
            {tools.map((tool, index) => (
              <div className="tool-card" key={tool.name}>
                <div className="card-top">
                  <div className="tool-icon">{tool.icon}</div>
                  <span className="tool-number">
                    0{index + 1}
                  </span>
                </div>

                <span className="tool-tag">{tool.tag}</span>

                <h3>{tool.name}</h3>

                <p>{tool.desc}</p>

                <button
                  type="button"
                  className="card-link"
                  onClick={() => {
                    if (tool.name === 'AI Chat Assistant') {
                      setActiveTool('chat')
                    } else if (tool.name === 'PDF Summarizer') {
                      setActiveTool('pdf')
                    } else {
                      alert(`${tool.name} will be available soon!`)
                    }
                  }}
                >
                  Explore tool ↗
                </button>
              </div>
            ))}
          </div>
        </section>

        <section className="about-section" id="about">
          <span className="eyebrow">WHY NEXUS AI?</span>

          <h2>
            Think bigger.<br />
            <span>Create without limits.</span>
          </h2>

          <p>
            One intelligent workspace. Endless opportunities.
            Welcome to a smarter way of working.
          </p>

          <button
            className="primary-button"
            onClick={() => setActiveTool('chat')}
          >
            Start Exploring ↗
          </button>
        </section>
      </main>

      <footer>
        <a href="#" className="logo">
          <span className="logo-icon">✦</span>
          NEXUS<span>AI</span>
        </a>

        <p>© 2026 NEXUS AI. Built for the future.</p>

        <span className="footer-note">
          ONE PLATFORM. INFINITE POSSIBILITIES.
        </span>
      </footer>
    </div>
  )
}

export default App
