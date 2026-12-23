
import './Notifications.css'

function Notifications() {
  const notifications = [
    {
      id: 1,
      title: 'Complaint Submitted',
      message: 'Your complaint has been successfully submitted.',
      date: 'Today',
      type: 'success'
    },
    {
      id: 2,
      title: 'Complaint Received',
      message: 'Your complaint has been received by the responsible office.',
      date: 'Yesterday',
      type: 'info'
    },
    {
      id: 3,
      title: 'Important Information',
      message: 'Please keep your complaint reference ID safe.',
      date: '2 days ago',
      type: 'warning'
    }
  ]

  return (
    <div className="notifications-container">
      <div className="notifications-header">
        <h1>Notifications</h1>
        <p>Stay updated about your complaint information.</p>
      </div>

      <div className="notifications-list">
        {notifications.map((notification) => (
          <div
            className={`notification-card ${notification.type}`}
            key={notification.id}
          >
            <div className="notification-icon">
              <span>●</span>
            </div>

            <div className="notification-content">
              <h3>{notification.title}</h3>
              <p>{notification.message}</p>
              <small>{notification.date}</small>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default Notifications

