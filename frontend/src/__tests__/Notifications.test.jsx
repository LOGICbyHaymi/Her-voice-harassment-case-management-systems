
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import Notifications from '../pages/Notifications'

describe('HerVoice Notifications Page', () => {
  it('should display Notifications heading', () => {
    render(<Notifications />)

    expect(
      screen.getByRole('heading', { name: 'Notifications' })
    ).toBeInTheDocument()
  })

  it('should display all notification titles', () => {
    render(<Notifications />)

    expect(screen.getByText('Complaint Submitted')).toBeInTheDocument()
    expect(screen.getByText('Complaint Received')).toBeInTheDocument()
    expect(screen.getByText('Important Information')).toBeInTheDocument()
  })

  it('should display notification messages', () => {
    render(<Notifications />)

    expect(
      screen.getByText('Your complaint has been successfully submitted.')
    ).toBeInTheDocument()

    expect(
      screen.getByText('Your complaint has been received by the responsible office.')
    ).toBeInTheDocument()
  })

  it('should display notification dates', () => {
    render(<Notifications />)

    expect(screen.getByText('Today')).toBeInTheDocument()
    expect(screen.getByText('Yesterday')).toBeInTheDocument()
    expect(screen.getByText('2 days ago')).toBeInTheDocument()
  })
})
