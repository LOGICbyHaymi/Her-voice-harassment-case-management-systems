
import './login.css'

function Login() {
  return (
    <div className="login-container">

      <div className="login-card">

        <h1>Welcome Back</h1>

        <p>Login to your HerVoice account</p>

        <form>
          <label>Student ID / Email</label>
          <input
            type="text"
            placeholder="Enter your Student ID or Email"
            required
          />

          <label>Password</label>
          <input
            type="password"
            placeholder="Enter your password"
            required
          />

          <button type="submit">
            Login
          </button>
        </form>

        <p className="login-note">
          Your information is kept confidential.
        </p>

      </div>

    </div>
  )
}

export default Login


