
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import Login from "../pages/Login.jsx";
describe('HerVoice Login Page', () => {

  it('should display Welcome Back heading', () => {
    render(<Login />)

    expect(
      screen.getByRole('heading', { name: 'Welcome Back' })
    ).toBeInTheDocument()
  })

  it('should display Student ID / Email input', () => {
    render(<Login />)

    expect(
      screen.getByPlaceholderText('Enter your Student ID or Email')
    ).toBeInTheDocument()
  })

  it('should display Password input', () => {
    render(<Login />)

    expect(
      screen.getByPlaceholderText('Enter your password')
    ).toBeInTheDocument()
  })

  it('should display Login button', () => {
    render(<Login />)

    expect(
      screen.getByRole('button', { name: 'Login' })
    ).toBeInTheDocument()
  })

})
