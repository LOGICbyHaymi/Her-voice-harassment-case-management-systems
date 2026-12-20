
import './TrackComplaint.css'

function TrackComplaint() {
  return (
    <div className="track-container">

      <div className="track-card">

        <h1>Track Your Complaint</h1>

        <p>
          Enter your Complaint ID to check your case information.
        </p>

        <form>
          <label>Complaint ID</label>

          <input
            type="text"
            placeholder="Enter your Complaint ID"
            required
          />

          <button type="submit">
            Track Complaint
          </button>
        </form>

        <div className="track-note">
          <p>
            Your complaint information is confidential.
          </p>
        </div>

      </div>

    </div>
  )
}

export default TrackComplaint
