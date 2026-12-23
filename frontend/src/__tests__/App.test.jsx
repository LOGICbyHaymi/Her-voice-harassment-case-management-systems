
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import App from '../App'

describe('HerVoice Home Page', () => {

  it('should display the HerVoice logo', () => {
    render(<App />)

    expect(screen.getByText('Her')).toBeInTheDocument()
    expect(screen.getByText('Voice')).toBeInTheDocument()
  })

  it('should display the main tagline', () => {
    render(<App />)

    expect(screen.getByText('YOUR VOICE MATTERS')).toBeInTheDocument()
  })

  it('should display Submit a Complaint button', () => {
    render(<App />)

    expect(
      screen.getByRole('button', { name: /submit a complaint/i })
    ).toBeInTheDocument()
  })

})
