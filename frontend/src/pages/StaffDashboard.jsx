
import './StaffDashboard.css'

function StaffDashboard() {
  const complaints = [
    {
      id: 'HV001',
      category: 'Harassment',
      date: 'Dec 18, 2026',
      status: 'Pending'
    },
    {
      id: 'HV002',
      category: 'Misconduct',
      date: 'Dec 19, 2026',
      status: 'Under Review'
    },
    {
      id: 'HV003',
      category: 'Discrimination',
      date: 'Dec 20, 2026',
      status: 'Pending'
    }
  ]

  return (
    <div className="staff-dashboard">
      <h1>Staff Dashboard</h1>
      <p>Manage and review submitted complaints.</p>

      <div className="staff-stats">
        <div className="staff-stat">
          <h2>3</h2>
          <p>Total Complaints</p>
        </div>
        <div className="staff-stat">
          <h2>2</h2>
          <p>Pending Review</p>
        </div>
        <div className="staff-stat">
          <h2>1</h2>
          <p>Under Review</p>
        </div>
      </div>

      <div className="complaints-table">
        <h2>Recent Complaints</h2>

        <table>
          <thead>
            <tr>
              <th>Complaint ID</th>
              <th>Category</th>
              <th>Date</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            {complaints.map((complaint) => (
              <tr key={complaint.id}>
                <td>{complaint.id}</td>
                <td>{complaint.category}</td>
                <td>{complaint.date}</td>
                <td>{complaint.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default StaffDashboard
