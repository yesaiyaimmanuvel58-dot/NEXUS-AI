
import { useState } from 'react'
import './App.css'
import ChatAssistant from './ChatAssistant.jsx'
import { API_BASE_URL } from './api.js'

// SUMMARY SECTION PARSER
const parsePdfSummary = (summary) => {
  const sections = [
    { title: 'Document Overview', icon: '📘' },
    { title: 'Main Summary', icon: '✨' },
    { title: 'Important Key Points', icon: '🎯' },
    { title: 'Important Details', icon: '📌' },
    { title: 'Conclusion', icon: '💡' },
  ]

  const headings = sections
    .map((section) => ({
      ...section,
      index: summary.indexOf(`## ${section.title}`),
    }))
    .filter((section) => section.index !== -1)
    .sort((a, b) => a.index - b.index)

  if (headings.length === 0) {
    return [{
      title: 'Summary',
      icon: '📄',
      content: summary.trim(),
    }]
  }

  return headings
    .map((section, index) => {
      const contentStart = section.index + `## ${section.title}`.length
      const contentEnd = headings[index + 1]?.index ?? summary.length

      return {
        ...section,
        content: summary.slice(contentStart, contentEnd).trim(),
      }
    })
    .filter((section) => section.content)
}

// RESUME SECTION PARSER
const parseResumeAnalysis = (analysis) => {
  const titles = [
    { title: 'ATS Compatibility Score', icon: '🎯' },
    { title: 'Professional Profile', icon: '👤' },
    { title: 'Key Skills', icon: '💻' },
    { title: 'Strengths', icon: '💪' },
    { title: 'Areas to Improve', icon: '🔍' },
    { title: 'Experience and Education', icon: '🎓' },
    { title: 'ATS Keywords', icon: '🔑' },
    { title: 'Improvement Suggestions', icon: '🚀' },
    { title: 'Improved Professional Summary', icon: '✨' },
  ]

  const headings = titles
    .map((section) => ({
      ...section,
      index: analysis.toLowerCase().indexOf(
        `## ${section.title}`.toLowerCase()
      ),
    }))
    .filter((section) => section.index !== -1)
    .sort((a, b) => a.index - b.index)

  if (!headings.length) {
    return [{
      title: 'Resume Analysis',
      icon: '📄',
      content: analysis.trim(),
    }]
  }

  return headings
    .map((section, index) => {
      const contentStart = section.index + `## ${section.title}`.length
      const contentEnd = headings[index + 1]?.index ?? analysis.length

      return {
        ...section,
        content: analysis.slice(contentStart, contentEnd).trim(),
      }
    })
    .filter((section) => section.content)
}

// EXTRACT ATS SCORE
const getAtsScore = (analysis) => {
  const section = analysis.match(
    /## ATS Compatibility Score([\s\S]*?)(?=\n## |$)/i
  )

  const match = section?.[1]?.match(/\b(\d{1,3})\s*(?:\/\s*100|%|out of 100)?/i)

  if (!match) return null

  const score = Number(match[1])
  return score >= 0 && score <= 100 ? score : null
}

function App() {
  const [activeTool, setActiveTool] = useState(null)

  // PDF STATES
  const [selectedFile, setSelectedFile] = useState(null)
  const [instructions, setInstructions] = useState('')

  // TEXT STATES
  const [inputText, setInputText] = useState('')
  const [textInstructions, setTextInstructions] = useState('')

  // RESUME STATES
  const [resumeFile, setResumeFile] = useState(null)
  const [resumeInstructions, setResumeInstructions] = useState('')
  const [resumeAnalysis, setResumeAnalysis] = useState('')

  // AI WRITER STATES
  const [writerTopic, setWriterTopic] = useState('')
  const [writerContentType, setWriterContentType] = useState('Professional Email')
  const [writerTone, setWriterTone] = useState('Professional')
  const [writerInstructions, setWriterInstructions] = useState('')
  const [writerContent, setWriterContent] = useState('')

  // IMAGE GENERATOR STATES
  const [imagePrompt, setImagePrompt] = useState('')
  const [generatedImage, setGeneratedImage] = useState('')
  const [imageMessage, setImageMessage] = useState('')

  // COMMON STATES
  const [summary, setSummary] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const tools = [
    { icon: '✦', name: 'AI Chat Assistant', desc: 'Chat with AI and get intelligent answers.', tag: 'POPULAR' },
    { icon: '📄', name: 'PDF Summarizer', desc: 'Turn lengthy documents into clear summaries.', tag: 'PRODUCTIVITY' },
    { icon: '⚡', name: 'Text Summarizer', desc: 'Summarize any text in seconds.', tag: 'SMART AI' },
    { icon: '👤', name: 'Resume Analyzer', desc: 'Analyze your resume and improve your profile.', tag: 'CAREER' },
    { icon: '✍️', name: 'AI Writer', desc: 'Create professional content effortlessly.', tag: 'CREATIVE' },
    { icon: '🎨', name: 'Image Generator', desc: 'Transform your imagination into visuals.', tag: 'CREATIVE' },
  ]

  // PDF FILE VALIDATION
  const handleFileChange = (e) => {
    const file = e.target.files?.[0]

    setSummary('')
    setError('')

    if (!file) {
      setSelectedFile(null)
      return
    }

    if (
      file.type !== 'application/pdf' &&
      !file.name.toLowerCase().endsWith('.pdf')
    ) {
      setError('Please select a valid PDF file.')
      e.target.value = ''
      setSelectedFile(null)
      return
    }

    if (file.size > 15 * 1024 * 1024) {
      setError('PDF file size must be below 15 MB.')
      e.target.value = ''
      setSelectedFile(null)
      return
    }

    setSelectedFile(file)
  }

  // PDF SUMMARIZER API
  const handleSummarize = async () => {
    if (!selectedFile || loading) return

    setLoading(true)
    setError('')
    setSummary('')

    try {
      const formData = new FormData()
      formData.append('pdf', selectedFile)

      if (instructions.trim()) {
        formData.append('instructions', instructions.trim())
      }

      const response = await fetch(
        `${API_BASE_URL}/api/summarize-pdf`,
        {
          method: 'POST',
          body: formData,
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.details || data.error || 'PDF summarization failed.')
      }

      if (!data.summary) {
        throw new Error('The AI did not return a summary.')
      }

      setSummary(data.summary)
    } catch (err) {
      setError(err.message || 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }

  // TEXT SUMMARIZER API
  const handleTextSummarize = async () => {
    if (!inputText.trim() || loading) return

    if (inputText.length > 50000) {
      setError('Text must be below 50,000 characters.')
      return
    }

    setLoading(true)
    setError('')
    setSummary('')

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/summarize-text`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text: inputText.trim(),
            instructions: textInstructions.trim(),
          }),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.details || data.error || 'Text summarization failed.')
      }

      if (!data.summary) {
        throw new Error('The AI did not return a summary.')
      }

      setSummary(data.summary)
    } catch (err) {
      setError(err.message || 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }

  // RESUME FILE VALIDATION
  const handleResumeFileChange = (e) => {
    const file = e.target.files?.[0]

    setResumeAnalysis('')
    setError('')

    if (!file) {
      setResumeFile(null)
      return
    }

    if (
      file.type !== 'application/pdf' &&
      !file.name.toLowerCase().endsWith('.pdf')
    ) {
      setError('Please select a valid PDF resume.')
      e.target.value = ''
      setResumeFile(null)
      return
    }

    if (file.size > 15 * 1024 * 1024) {
      setError('Resume PDF must be below 15 MB.')
      e.target.value = ''
      setResumeFile(null)
      return
    }

    setResumeFile(file)
  }

  // RESUME ANALYZER API
  const handleResumeAnalysis = async () => {
    if (!resumeFile || loading) return

    setLoading(true)
    setError('')
    setResumeAnalysis('')

    try {
      const formData = new FormData()
      formData.append('resume', resumeFile)

      if (resumeInstructions.trim()) {
        formData.append('instructions', resumeInstructions.trim())
      }

      const response = await fetch(
        `${API_BASE_URL}/api/analyze-resume`,
        {
          method: 'POST',
          body: formData,
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.details || data.error || 'Resume analysis failed.'
        )
      }

      if (!data.analysis) {
        throw new Error('AI did not return a resume analysis.')
      }

      setResumeAnalysis(data.analysis)
    } catch (err) {
      setError(err.message || 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }

  // AI WRITER API
  const handleAIWriter = async () => {
    if (!writerTopic.trim() || loading) return

    setLoading(true)
    setError('')
    setWriterContent('')

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/ai-writer`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            topic: writerTopic.trim(),
            contentType: writerContentType,
            tone: writerTone,
            instructions: writerInstructions.trim(),
          }),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.details || data.error || 'Content generation failed.'
        )
      }

      if (!data.content) {
        throw new Error('AI did not return any content.')
      }

      setWriterContent(data.content)
    } catch (err) {
      setError(err.message || 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }

  // COPY AI WRITER CONTENT
  const copyWriterContent = async () => {
    try {
      await navigator.clipboard.writeText(writerContent)
      alert('AI Writer content copied successfully!')
    } catch {
      setError('Unable to copy content. Please copy it manually.')
    }
  }

  // IMAGE GENERATOR API
  const handleGenerateImage = async () => {
    if (!imagePrompt.trim() || loading) return

    setLoading(true)
    setError('')
    setGeneratedImage('')
    setImageMessage('')

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/generate-image`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            prompt: imagePrompt.trim(),
          }),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.details || data.error || 'Image generation failed.'
        )
      }

      if (!data.image) {
        throw new Error('AI did not return an image.')
      }

      setGeneratedImage(data.image)
      setImageMessage(data.message || '')
    } catch (err) {
      setError(err.message || 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }

  // DOWNLOAD GENERATED IMAGE
  const handleDownloadImage = () => {
    if (!generatedImage) return

    const link = document.createElement('a')
    link.href = generatedImage
    link.download = `nexus-ai-image-${Date.now()}.png`

    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  // RESET
  const goBack = () => {
    setActiveTool(null)
    setSelectedFile(null)
    setInstructions('')
    setInputText('')
    setTextInstructions('')
    setResumeFile(null)
    setResumeInstructions('')
    setResumeAnalysis('')
    setWriterTopic('')
    setWriterContentType('Professional Email')
    setWriterTone('Professional')
    setWriterInstructions('')
    setWriterContent('')
    setImagePrompt('')
    setGeneratedImage('')
    setImageMessage('')
    setSummary('')
    setError('')
    setLoading(false)
  }

  // COPY SUMMARY
  const copySummary = async () => {
    try {
      await navigator.clipboard.writeText(summary)
      alert('Summary copied successfully!')
    } catch {
      setError('Unable to copy summary. Please copy it manually.')
    }
  }

  // COPY RESUME ANALYSIS
  const copyResumeAnalysis = async () => {
    try {
      await navigator.clipboard.writeText(resumeAnalysis)
      alert('Resume analysis copied successfully!')
    } catch {
      setError('Unable to copy analysis. Please copy it manually.')
    }
  }

  // COMMON SUMMARY CARDS
  const renderSummaryCards = () => (
    <div className="pdf-summary-result">
      <div className="pdf-summary-heading">
        <h2>✨ Your Summary</h2>
        <button type="button" onClick={copySummary}>
          Copy Summary
        </button>
      </div>

      <div className="pdf-summary-cards">
        {parsePdfSummary(summary).map((section, index) => (
          <section className="pdf-summary-card" key={section.title}>
            <div className="pdf-summary-card-title">
              <span>{section.icon}</span>
              <h3>{section.title}</h3>
              <small>{String(index + 1).padStart(2, '0')}</small>
            </div>

            <div className="pdf-summary-card-text">
              {section.content}
            </div>
          </section>
        ))}
      </div>
    </div>
  )

  // CHAT PAGE
  if (activeTool === 'chat') {
    return <ChatAssistant onBack={goBack} />
  }

  // PDF PAGE
  if (activeTool === 'pdf') {
    return (
      <div className="chat-page">
        <header className="chat-header">
          <button className="back-button" onClick={goBack}>
            ← Back to NEXUS AI
          </button>
          <div className="chat-brand"><span>✦</span> NEXUS AI</div>
          <div className="online-status"><span></span> PDF Summarizer</div>
        </header>

        <main className="chat-main">
          <div className="chat-welcome">
            <div className="chat-big-icon">📄</div>
            <span className="eyebrow">PRODUCTIVITY TOOL</span>
            <h1>PDF <span>Summarizer.</span></h1>
            <p>Upload your document and turn lengthy content into clear, easy-to-understand summaries.</p>
          </div>

          <div className="pdf-upload-section">
            <label className="pdf-upload-box" htmlFor="pdf-file">
              <div className="pdf-upload-icon">📁</div>
              <h3>Upload your PDF</h3>
              <p>Click here to select a PDF document</p>
              <span className="pdf-upload-hint">PDF files only · Maximum 15 MB</span>

              <input
                id="pdf-file"
                type="file"
                accept=".pdf,application/pdf"
                onChange={handleFileChange}
                disabled={loading}
                hidden
              />
            </label>

            {selectedFile && (
              <div className="pdf-selected-file">
                <span>📄</span>
                <div>
                  <strong>{selectedFile.name}</strong>
                  <small>{(selectedFile.size / (1024 * 1024)).toFixed(2)} MB</small>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedFile(null)
                    setSummary('')
                    setError('')
                  }}
                  disabled={loading}
                  aria-label="Remove selected PDF"
                >
                  ✕
                </button>
              </div>
            )}

            <textarea
              className="pdf-instructions"
              placeholder="Optional: Tell AI how you want the summary..."
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              disabled={loading}
              rows={3}
            />

            {error && <div className="pdf-error" role="alert">{error}</div>}

            <button
              type="button"
              className="primary-button"
              disabled={!selectedFile || loading}
              onClick={handleSummarize}
            >
              {loading ? 'Analyzing PDF...' : 'Summarize PDF ↗'}
            </button>

            {loading && <p className="pdf-loading">✦ NEXUS AI is reading your PDF. Please wait...</p>}
            {summary && renderSummaryCards()}

            <p className="chat-disclaimer">NEXUS AI · AI-powered document summarization</p>
          </div>
        </main>
      </div>
    )
  }

  // TEXT PAGE
  if (activeTool === 'text') {
    return (
      <div className="chat-page">
        <header className="chat-header">
          <button className="back-button" onClick={goBack}>← Back to NEXUS AI</button>
          <div className="chat-brand"><span>✦</span> NEXUS AI</div>
          <div className="online-status"><span></span> Text Summarizer</div>
        </header>

        <main className="chat-main">
          <div className="chat-welcome">
            <div className="chat-big-icon">⚡</div>
            <span className="eyebrow">SMART AI PRODUCTIVITY</span>
            <h1>Text <span>Summarizer.</span></h1>
            <p>Paste your lengthy text and let NEXUS AI transform it into a clear summary.</p>
          </div>

          <div className="pdf-upload-section text-summarizer-section">
            <div className="text-input-heading">
              <h3>📝 Enter your text</h3>
              <span>{inputText.length.toLocaleString()} / 50,000</span>
            </div>

            <textarea
              className="pdf-instructions text-input-area"
              placeholder="Paste your text here..."
              value={inputText}
              onChange={(e) => {
                setInputText(e.target.value)
                setSummary('')
                setError('')
              }}
              disabled={loading}
              rows={12}
            />

            <div className="text-input-heading">
              <h3>⚙️ Custom Instructions</h3>
              <span>Optional</span>
            </div>

            <textarea
              className="pdf-instructions"
              placeholder="Example: Explain in simple English, use bullet points..."
              value={textInstructions}
              onChange={(e) => setTextInstructions(e.target.value)}
              disabled={loading}
              rows={3}
            />

            {error && <div className="pdf-error" role="alert">{error}</div>}

            <button
              type="button"
              className="primary-button"
              disabled={!inputText.trim() || inputText.length > 50000 || loading}
              onClick={handleTextSummarize}
            >
              {loading ? 'Summarizing Text...' : 'Summarize Text ↗'}
            </button>

            {loading && <p className="pdf-loading">✦ NEXUS AI is preparing your summary...</p>}
            {summary && renderSummaryCards()}

            <p className="chat-disclaimer">NEXUS AI · AI-powered text summarization</p>
          </div>
        </main>
      </div>
    )
  }

  // RESUME ANALYZER PAGE
  if (activeTool === 'resume') {
    const atsScore = resumeAnalysis ? getAtsScore(resumeAnalysis) : null

    return (
      <div className="chat-page resume-page">
        <header className="chat-header">
          <button className="back-button" onClick={goBack}>
            ← Back to NEXUS AI
          </button>
          <div className="chat-brand"><span>✦</span> NEXUS AI</div>
          <div className="online-status"><span></span> Resume Analyzer</div>
        </header>

        <main className="chat-main">
          <div className="chat-welcome">
            <div className="chat-big-icon">👤</div>
            <span className="eyebrow">CAREER TOOL</span>
            <h1>Resume <span>Analyzer.</span></h1>
            <p>Upload your resume and get an AI-powered review with ATS estimate, skills analysis and practical improvements.</p>
          </div>

          <div className="pdf-upload-section resume-upload-section">
            <label className="pdf-upload-box" htmlFor="resume-file">
              <div className="pdf-upload-icon">📄</div>
              <h3>Upload your Resume</h3>
              <p>Click here to select your resume PDF</p>
              <span className="pdf-upload-hint">PDF files only · Maximum 15 MB</span>

              <input
                id="resume-file"
                type="file"
                accept=".pdf,application/pdf"
                onChange={handleResumeFileChange}
                disabled={loading}
                hidden
              />
            </label>

            {resumeFile && (
              <div className="pdf-selected-file">
                <span>📄</span>
                <div>
                  <strong>{resumeFile.name}</strong>
                  <small>{(resumeFile.size / (1024 * 1024)).toFixed(2)} MB</small>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setResumeFile(null)
                    setResumeAnalysis('')
                    setError('')
                  }}
                  disabled={loading}
                  aria-label="Remove resume"
                >
                  ✕
                </button>
              </div>
            )}

            <div className="text-input-heading">
              <h3>⚙️ Custom Instructions</h3>
              <span>Optional</span>
            </div>

            <textarea
              className="pdf-instructions"
              placeholder="Example: Analyze this resume for a software developer job. Focus on ATS keywords and technical skills..."
              value={resumeInstructions}
              onChange={(e) => setResumeInstructions(e.target.value)}
              disabled={loading}
              rows={4}
            />

            {error && <div className="pdf-error" role="alert">{error}</div>}

            <button
              type="button"
              className="primary-button"
              disabled={!resumeFile || loading}
              onClick={handleResumeAnalysis}
            >
              {loading ? 'Analyzing Resume...' : 'Analyze My Resume ↗'}
            </button>

            {loading && (
              <p className="pdf-loading">
                ✦ NEXUS AI is reviewing your resume. Please wait...
              </p>
            )}

            {resumeAnalysis && (
              <div className="pdf-summary-result resume-analysis-result">
                <div className="pdf-summary-heading">
                  <h2>✨ Your Resume Report</h2>
                  <button type="button" onClick={copyResumeAnalysis}>
                    Copy Report
                  </button>
                </div>

                {atsScore !== null && (
                  <div className="resume-score-card">
                    <div>
                      <span className="eyebrow">AI ESTIMATED ATS SCORE</span>
                      <h2>{atsScore}<small>/100</small></h2>
                      <p>This is an AI estimate, not a score from an actual employer ATS.</p>
                    </div>

                    <div
                      className="resume-score-circle"
                      style={{ '--score': `${atsScore}%` }}
                    >
                      <strong>{atsScore}%</strong>
                    </div>
                  </div>
                )}

                <div className="pdf-summary-cards resume-analysis-cards">
                  {parseResumeAnalysis(resumeAnalysis).map((section, index) => (
                    <section className="pdf-summary-card" key={section.title}>
                      <div className="pdf-summary-card-title">
                        <span>{section.icon}</span>
                        <h3>{section.title}</h3>
                        <small>{String(index + 1).padStart(2, '0')}</small>
                      </div>

                      <div className="pdf-summary-card-text">
                        {section.content}
                      </div>
                    </section>
                  ))}
                </div>
              </div>
            )}

            <p className="chat-disclaimer">
              NEXUS AI · AI-powered resume analysis. Review suggestions before using them.
            </p>
          </div>
        </main>
      </div>
    )
  }

  // AI WRITER PAGE
  if (activeTool === 'writer') {
    return (
      <div className="chat-page ai-writer-page">
        <header className="chat-header">
          <button className="back-button" onClick={goBack}>
            ← Back to NEXUS AI
          </button>

          <div className="chat-brand">
            <span>✦</span> NEXUS AI
          </div>

          <div className="online-status">
            <span></span> AI Writer
          </div>
        </header>

        <main className="chat-main">
          <div className="chat-welcome">
            <div className="chat-big-icon">✍️</div>
            <span className="eyebrow">CREATIVE CONTENT TOOL</span>
            <h1>AI <span>Writer.</span></h1>
            <p>
              Turn your ideas into professional emails, articles, captions
              and creative content with NEXUS AI.
            </p>
          </div>

          <div className="pdf-upload-section ai-writer-section">
            <div className="text-input-heading">
              <h3>💡 What do you want to write?</h3>
              <span>{writerTopic.length.toLocaleString()} / 10,000</span>
            </div>

            <textarea
              className="pdf-instructions text-input-area"
              placeholder="Example: Write an email requesting leave for two days due to personal reasons..."
              value={writerTopic}
              onChange={(e) => {
                setWriterTopic(e.target.value)
                setWriterContent('')
                setError('')
              }}
              disabled={loading}
              rows={5}
              maxLength={10000}
            />

            <div className="text-input-heading">
              <h3>📝 Content Type</h3>
              <span>Choose a format</span>
            </div>

            <select
              className="pdf-instructions writer-select"
              value={writerContentType}
              onChange={(e) => {
                setWriterContentType(e.target.value)
                setWriterContent('')
              }}
              disabled={loading}
            >
              <option>Professional Email</option>
              <option>Blog Post</option>
              <option>Article</option>
              <option>Social Media Caption</option>
              <option>Product Description</option>
              <option>Cover Letter</option>
              <option>Report</option>
              <option>Professional Document</option>
              <option>Creative Story</option>
              <option>Other</option>
            </select>

            <div className="text-input-heading">
              <h3>🎨 Writing Tone</h3>
              <span>Choose a style</span>
            </div>

            <select
              className="pdf-instructions writer-select"
              value={writerTone}
              onChange={(e) => {
                setWriterTone(e.target.value)
                setWriterContent('')
              }}
              disabled={loading}
            >
              <option>Professional</option>
              <option>Friendly</option>
              <option>Formal</option>
              <option>Creative</option>
              <option>Persuasive</option>
              <option>Simple</option>
              <option>Engaging</option>
            </select>

            <div className="text-input-heading">
              <h3>⚙️ Additional Instructions</h3>
              <span>Optional</span>
            </div>

            <textarea
              className="pdf-instructions"
              placeholder="Example: Keep it short, use simple English, include a catchy heading..."
              value={writerInstructions}
              onChange={(e) => {
                setWriterInstructions(e.target.value)
                setWriterContent('')
              }}
              disabled={loading}
              rows={4}
            />

            {error && (
              <div className="pdf-error" role="alert">
                {error}
              </div>
            )}

            <button
              type="button"
              className="primary-button"
              disabled={!writerTopic.trim() || writerTopic.length > 10000 || loading}
              onClick={handleAIWriter}
            >
              {loading ? 'Creating Content...' : 'Generate Content ✦'}
            </button>

            {loading && (
              <p className="pdf-loading">
                ✦ NEXUS AI is creating your content. Please wait...
              </p>
            )}

            {writerContent && (
              <div className="pdf-summary-result writer-result">
                <div className="pdf-summary-heading">
                  <h2>✨ Your Generated Content</h2>

                  <button
                    type="button"
                    onClick={copyWriterContent}
                  >
                    Copy Content
                  </button>
                </div>

                <section className="pdf-summary-card writer-content-card">
                  <div className="pdf-summary-card-title">
                    <span>✍️</span>
                    <h3>{writerContentType}</h3>
                    <small>AI GENERATED</small>
                  </div>

                  <div className="pdf-summary-card-text writer-content-text">
                    {writerContent}
                  </div>
                </section>

                <button
                  type="button"
                  className="primary-button writer-regenerate-button"
                  onClick={handleAIWriter}
                  disabled={loading}
                >
                  Generate Again ↻
                </button>
              </div>
            )}

            <p className="chat-disclaimer">
              NEXUS AI · AI-powered content creation. Review generated content before publishing.
            </p>
          </div>
        </main>
      </div>
    )
  }

  // IMAGE GENERATOR PAGE
  if (activeTool === 'image') {
    return (
      <div className="chat-page image-generator-page">
        <header className="chat-header">
          <button className="back-button" onClick={goBack}>
            ← Back to NEXUS AI
          </button>

          <div className="chat-brand">
            <span>✦</span> NEXUS AI
          </div>

          <div className="online-status">
            <span></span> Image Generator
          </div>
        </header>

        <main className="chat-main">
          <div className="chat-welcome">
            <div className="chat-big-icon">🎨</div>
            <span className="eyebrow">AI CREATIVE STUDIO</span>
            <h1>Image <span>Generator.</span></h1>
            <p>
              Describe your imagination and let NEXUS AI transform your
              words into a unique visual.
            </p>
          </div>

          <div className="pdf-upload-section image-generator-section">
            <div className="text-input-heading">
              <h3>💡 Describe your image</h3>
              <span>{imagePrompt.length} / 3000</span>
            </div>

            <textarea
              className="pdf-instructions text-input-area"
              placeholder="Example: A beautiful futuristic city at sunset, cinematic lighting, ultra-detailed digital art..."
              value={imagePrompt}
              onChange={(e) => {
                setImagePrompt(e.target.value)
                setGeneratedImage('')
                setImageMessage('')
                setError('')
              }}
              disabled={loading}
              rows={6}
              maxLength={3000}
            />

            <div className="image-prompt-tips">
              <strong>✨ Prompt tip</strong>
              <p>
                Describe the subject, background, colours, art style and
                lighting to get a more detailed image.
              </p>
            </div>

            {error && (
              <div className="pdf-error" role="alert">
                {error}
              </div>
            )}

            <button
              type="button"
              className="primary-button"
              disabled={!imagePrompt.trim() || loading}
              onClick={handleGenerateImage}
            >
              {loading ? 'Creating Your Image...' : 'Generate Image 🎨'}
            </button>

            {loading && (
              <p className="pdf-loading">
                ✦ NEXUS AI is creating your image. This may take a little while...
              </p>
            )}

            {generatedImage && (
              <div className="pdf-summary-result image-result">
                <div className="pdf-summary-heading">
                  <h2>✨ Your Generated Image</h2>
                </div>

                <div className="generated-image-container">
                  <img
                    src={generatedImage}
                    alt={imagePrompt}
                    className="generated-image"
                  />
                </div>

                {imageMessage && (
                  <p className="image-result-message">{imageMessage}</p>
                )}

                <button
                  type="button"
                  className="primary-button image-download-button"
                  onClick={handleDownloadImage}
                >
                  ⬇ Download Image
                </button>

                <button
                  type="button"
                  className="secondary-button image-regenerate-button"
                  onClick={handleGenerateImage}
                  disabled={loading}
                >
                  Generate Another Image ↻
                </button>
              </div>
            )}

            <p className="chat-disclaimer">
              NEXUS AI · AI-powered image generation. Generated results may vary.
            </p>
          </div>
        </main>
      </div>
    )
  }

  // HOME PAGE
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
            <div><strong>06+</strong><small>AI Tools</small></div>
            <div><strong>24/7</strong><small>Availability</small></div>
            <div><strong>∞</strong><small>Possibilities</small></div>
          </div>
        </section>

        <section className="tools-section" id="tools">
          <div className="section-heading">
            <span className="eyebrow">POWERFUL FEATURES</span>
            <h2>
              Everything you need.<br />
              <span>Powered by AI.</span>
            </h2>
            <p>Discover intelligent tools designed to make your work smarter and faster.</p>
          </div>

          <div className="tools-grid">
            {tools.map((tool, index) => (
              <div className="tool-card" key={tool.name}>
                <div className="card-top">
                  <div className="tool-icon">{tool.icon}</div>
                  <span className="tool-number">0{index + 1}</span>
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
                    } else if (tool.name === 'Text Summarizer') {
                      setActiveTool('text')
                    } else if (tool.name === 'Resume Analyzer') {
                      setActiveTool('resume')
                    } else if (tool.name === 'AI Writer') {
                      setActiveTool('writer')
                    } else if (tool.name === 'Image Generator') {
                      setActiveTool('image')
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
          <p>One intelligent workspace. Endless opportunities. Welcome to a smarter way of working.</p>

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
        <span className="footer-note">ONE PLATFORM. INFINITE POSSIBILITIES.</span>
      </footer>
    </div>
  )
}

export default App
