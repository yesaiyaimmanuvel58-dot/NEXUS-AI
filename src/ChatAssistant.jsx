
import { useState, useEffect } from 'react'
import './App.css'
import { API_BASE_URL } from './api.js'

// Decode HTML entities
const decodeHtml = (value = '') => {
  let result = String(value)

  const namedEntities = {
    '&amp;': '&',
    '&lt;': '<',
    '&gt;': '>',
    '&quot;': '"',
    '&apos;': "'",
    '&nbsp;': ' ',
  }

  for (let i = 0; i < 8; i++) {
    const previous = result

    result = result
      .replace(/&#x([0-9a-f]+);?/gi, (match, hex) => {
        const code = parseInt(hex, 16)
        try {
          if (code >= 0 && code <= 0x10ffff && !(code >= 0xd800 && code <= 0xdfff)) {
            return String.fromCodePoint(code)
          }
        } catch {}
        return match
      })
      .replace(/&#([0-9]+);?/g, (match, dec) => {
        const code = parseInt(dec, 10)
        try {
          if (code >= 0 && code <= 0x10ffff && !(code >= 0xd800 && code <= 0xdfff)) {
            return String.fromCodePoint(code)
          }
        } catch {}
        return match
      })
      .replace(/&amp;|&lt;|&gt;|&quot;|&apos;|&nbsp;/gi,
        (entity) => namedEntities[entity.toLowerCase()] || entity
      )

    if (result === previous) break
  }

  return result
}

const cleanDisplayText = (value = '') => decodeHtml(String(value))

const removeSourceCitations = (text = '') => {
  return String(text)
    .replace(/\s*\(\s*(?:sources?\s*\d+\s*)(?:,\s*sources?\s*\d+\s*)*\)/gi, '')
    .replace(/\s*\(\s*sources?\s+\d+(?:\s*[-–,]\s*\d+)*\s*\)/gi, '')
    .replace(/\s*\[\s*(?:sources?\s*\d+\s*)(?:,\s*sources?\s*\d+\s*)*\]/gi, '')
    .replace(/\s*\[\s*sources?\s+\d+(?:\s*[-–,]\s*\d+)*\s*\]/gi, '')
    .replace(/\s*\[\s*\d+(?:\s*[,–-]\s*\d+)*\s*\]/g, '')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

const formatMessage = (text = '') => {
  const cleaned = removeSourceCitations(cleanDisplayText(text))
    .replace(/\\\r?\n/g, '\n')
    .replace(/\\n/g, '\n')
    .replace(/\\r/g, '')
    .replace(/\\\*\*/g, '**')
    .replace(/\\\*/g, '*')
    .replace(/\\_/g, '_')
    .replace(/>\s*(\*\*)/g, '$1')
    .replace(/(\d)\*\*(\d+)\*\*/g, '$1$2')
    .replace(/\*\*(\d+)\*\*(\d)/g, '$1$2')

  const lines = cleaned.split('\n')

  return lines.map((line, index) => (
    <span key={index}>
      {line.split(/(\*\*.*?\*\*)/g).map((part, partIndex) => {
        if (part.startsWith('**') && part.endsWith('**')) {
          return <strong key={partIndex}>{part.slice(2, -2)}</strong>
        }
        return part
      })}
      {index < lines.length - 1 && <br />}
    </span>
  ))
}

const HISTORY_KEY = 'nexus_ai_search_history'

const WELCOME_MESSAGE = {
  role: 'assistant',
  text: 'Hello! 👋 Welcome to NEXUS AI. I am your AI assistant. How can I help you today?',
}

function ChatAssistant({ onBack }) {
  const [messages, setMessages] = useState([WELCOME_MESSAGE])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [history, setHistory] = useState([])
  const [showHistory, setShowHistory] = useState(false)

  // Load saved history
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]')
      if (Array.isArray(saved)) setHistory(saved)
    } catch {
      setHistory([])
    }
  }, [])

  // Save history
  const saveHistory = (updatedHistory) => {
    setHistory(updatedHistory)
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(updatedHistory))
    } catch (error) {
      console.error('Could not save search history:', error)
    }
  }

  // NEW CHAT
  const startNewChat = () => {
    if (loading) return

    setMessages([WELCOME_MESSAGE])
    setInput('')
    setShowHistory(false)
  }

  const sendMessage = async (e) => {
    e.preventDefault()

    const userMessage = input.trim()
    if (!userMessage || loading) return

    const conversationId = Date.now().toString()

    setMessages((prev) => [
      ...prev,
      { role: 'user', text: userMessage },
    ])

    setInput('')
    setLoading(true)

    try {
      const response = await fetch(`${API_BASE_URL}/api/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ message: userMessage }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.details || data.error || 'Something went wrong.')
      }

      const reply = removeSourceCitations(data.reply || 'No response received.')

      setMessages((prev) => [
        ...prev,
        { role: 'assistant', text: reply },
      ])

      const updatedHistory = [
        {
          id: conversationId,
          question: userMessage,
          answer: reply,
          date: new Date().toISOString(),
        },
        ...history.filter((item) => item.question !== userMessage),
      ].slice(0, 100)

      saveHistory(updatedHistory)
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', text: `Sorry! ${error.message}` },
      ])
    } finally {
      setLoading(false)
    }
  }

  const openHistoryItem = (item) => {
    setMessages([
      { role: 'user', text: item.question },
      { role: 'assistant', text: item.answer },
    ])
    setShowHistory(false)
  }

  const clearHistory = () => {
    if (!window.confirm('Are you sure you want to clear all search history?')) return
    saveHistory([])
  }

  return (
    <div className="chat-page">
      <header className="chat-header">
        <button className="back-button" onClick={onBack}>
          ← Back to NEXUS AI
        </button>

        <div className="chat-brand">
          <span>✦</span> NEXUS AI
        </div>

        <div className="online-status">
          <span></span> AI Connected
        </div>
      </header>

      <main className="chat-main">
        <div className="chat-welcome">
          <div className="chat-big-icon">✦</div>
          <span className="eyebrow">YOUR INTELLIGENT ASSISTANT</span>
          <h1>
            How can I <span>help you?</span>
          </h1>
          <p>Ask anything. Explore ideas. Think without limits.</p>
        </div>

        {/* NEW CHAT + HISTORY BUTTONS */}
        <div className="history-toolbar">
          <button
            type="button"
            className="history-toggle"
            onClick={startNewChat}
            disabled={loading}
          >
            ✨ New Chat
          </button>

          <button
            type="button"
            className="history-toggle"
            onClick={() => setShowHistory((prev) => !prev)}
          >
            🕘 {showHistory ? 'Close History' : `Search History (${history.length})`}
          </button>
        </div>

        {showHistory && (
          <section className="history-panel">
            <div className="history-heading">
              <h3>Recent Searches</h3>
              {history.length > 0 && (
                <button type="button" onClick={clearHistory}>
                  Clear All
                </button>
              )}
            </div>

            {history.length === 0 ? (
              <p className="empty-history">No search history yet.</p>
            ) : (
              <div className="history-list">
                {history.map((item) => (
                  <button
                    type="button"
                    className="history-item"
                    key={item.id}
                    onClick={() => openHistoryItem(item)}
                  >
                    <span>🔎 {item.question}</span>
                    <small>
                      {new Date(item.date).toLocaleString()}
                    </small>
                  </button>
                ))}
              </div>
            )}
          </section>
        )}

        <div className="chat-messages">
          {messages.map((message, index) => (
            <div
              className={`message ${message.role}`}
              key={index}
            >
              <div className="message-avatar">
                {message.role === 'assistant' ? '✦' : 'U'}
              </div>

              <div className="message-content">
                <small>
                  {message.role === 'assistant' ? 'NEXUS AI' : 'YOU'}
                </small>
                <p className="message-text">
                  {formatMessage(message.text)}
                </p>
              </div>
            </div>
          ))}

          {loading && (
            <div className="message assistant">
              <div className="message-avatar">✦</div>
              <div className="message-content">
                <small>NEXUS AI</small>
                <p>Thinking... ⏳</p>
              </div>
            </div>
          )}
        </div>

        <form className="chat-input-area" onSubmit={sendMessage}>
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Message NEXUS AI..."
            disabled={loading}
          />

          <button type="submit" disabled={!input.trim() || loading}>
            ↑
          </button>
        </form>

        <p className="chat-disclaimer">
          NEXUS AI · Powered by Gemini + Tavily Search
        </p>
      </main>
    </div>
  )
}

export default ChatAssistant
