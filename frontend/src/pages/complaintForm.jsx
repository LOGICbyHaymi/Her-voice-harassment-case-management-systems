import './complaintForm.css'

function ComplaintForm() {
  return (
    <div className="complaint-container">
      <h1>Submit a Complaint</h1>
      <p>Your voice matters. We are here to listen.</p>

      <form>
        <label>Full Name</label>
        <input type="text" placeholder="Enter your full name" required />

        <label>Student ID</label>
        <input type="text" placeholder="Enter your student ID" required />

        <label>Complaint Category</label>
        <select required>
          <option value="">Select category</option>
          <option>Harassment</option>
          <option>Misconduct</option>
          <option>Discrimination</option>
          <option>Other</option>
        </select>

        <label>Describe Your Complaint</label>
        <textarea placeholder="Write your complaint here..." rows="6" required />

        <button type="submit">Submit Complaint</button>
      </form>
    </div>
  )
}

export default ComplaintForm