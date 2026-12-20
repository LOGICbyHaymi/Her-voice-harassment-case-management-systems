
import './complaintForm.css'

function ComplaintForm() {
  return (
    <div className="complaint-container">
      <h1>Submit a Complaint</h1>
      <p>Your voice matters. We are here to listen.</p>

      <form>
        <label>Full Name</label>
        <input
          type="text"
          placeholder="Enter your full name"
          required
        />

        <label>Student ID</label>
        <input
          type="text"
          placeholder="Enter your student ID"
          required
        />

        <label>Complaint Category</label>
        <select required>
          <option value="">Select category</option>
          <option value="Harassment">Harassment</option>
          <option value="Misconduct">Misconduct</option>
          <option value="Discrimination">Discrimination</option>
          <option value="Other">Other</option>
        </select>

        <label>Describe Your Complaint</label>
        <textarea
          placeholder="Write your complaint here..."
          rows="6"
          required
        />

        <label>Attach Evidence (Optional)</label>
        <input
          type="file"
          accept="image/*,video/*,.pdf,.doc,.docx"
          multiple
        />

        <p className="file-hint">
          You can upload photos, videos, or documents as evidence.
        </p>

        <button type="submit">
          Submit Complaint
        </button>
      </form>
    </div>
  )
}

export default ComplaintForm
