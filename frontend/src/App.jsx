
import heroImg from './assets/hero.png'
import ComplaintForm from './pages/complaintForm'
import './App.css'
import { useState } from 'react'

function App() {
  const [showComplaint, setShowComplaint] = useState(false)

  return (
    <div className="app">

      {/* Navigation Bar */}
      <nav className="navbar">
        <h2 className="logo">
          Her<span>Voice</span>
        </h2>

        <div className="nav-links">
          <a href="#home">Home</a>
          <a href="#about">About</a>
          <a href="#process">How It Works</a>
        </div>

        <button className="login-btn">
          Login
        </button>
      </nav>

      {/* Conditional Rendering */}
      {showComplaint ? (

        <div>
          <button
            className="report-btn"
            onClick={() => setShowComplaint(false)}
          >
            Back to Home
          </button>

          <ComplaintForm />
        </div>

      ) : (

        <main>

          {/* Home Section */}
          <section className="hero-section" id="home">

            <div className="hero-content">

              <p className="tagline">
                YOUR VOICE MATTERS
              </p>

              <h1>
                Speak Up.
                <br />
                Be Heard.
                <br />
                <span>Feel Safe.</span>
              </h1>

              <p className="description">
                A secure university case management platform
                designed to receive, manage, and investigate
                harassment and misconduct complaints.
              </p>

              <button
                className="report-btn"
                onClick={() => setShowComplaint(true)}
              >
                Submit a Complaint
              </button>

            </div>

            <div className="hero-image">
              <img
                src={heroImg}
                alt="HerVoice support illustration"
              />
            </div>

          </section>

          {/* About Section */}
          <section className="about-section" id="about">

            <h2>About HerVoice</h2>

            <p>
              HerVoice provides a confidential and organized
              platform for handling university complaints
              and supporting a safe campus environment.
            </p>

          </section>

          {/* How It Works */}
          <section className="process-section" id="process">

            <h2>How It Works</h2>

            <div className="process-cards">

              <div className="process-card">
                <h3>01. Submit</h3>
                <p>
                  Submit your complaint through the platform.
                </p>
              </div>

              <div className="process-card">
                <h3>02. Review</h3>
                <p>
                  The responsible office reviews the complaint.
                </p>
              </div>

              <div className="process-card">
                <h3>03. Investigation</h3>
                <p>
                  Assigned investigators handle the case.
                </p>
              </div>

            </div>

          </section>

        </main>

      )}

      {/* Footer */}
      <footer>
        <p>
          © 2026 HerVoice | Debre Berhan University
        </p>
      </footer>

    </div>
  )
}

export default App
