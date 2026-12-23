
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import TrackComplaint from '../pages/TrackComplaint'

describe('HerVoice Track Complaint Page', () => {
  it('should display Track Your Complaint heading', () => {
    render(<TrackComplaint />)

    expect(
      screen.getByRole('heading', { name: 'Track Your Complaint' })
    ).toBeInTheDocument()
  })

  it('should display Complaint ID input', () => {
    render(<TrackComplaint />)

    expect(
      screen.getByPlaceholderText('Enter your Complaint ID')
    ).toBeInTheDocument()
  })

  it('should display Track Complaint button', () => {
    render(<TrackComplaint />)

    expect(
      screen.getByRole('button', { name: 'Track Complaint' })
    ).toBeInTheDocument()
  })
})
