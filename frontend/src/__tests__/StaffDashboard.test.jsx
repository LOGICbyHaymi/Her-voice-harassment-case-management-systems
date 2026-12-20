
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import StaffDashboard from '../pages/StaffDashboard'

describe('HerVoice Staff Dashboard', () => {
  it('should display Staff Dashboard heading', () => {
    render(<StaffDashboard />)

    expect(
      screen.getByRole('heading', { name: 'Staff Dashboard' })
    ).toBeInTheDocument()
  })

  it('should display dashboard statistics', () => {
    render(<StaffDashboard />)

    expect(screen.getByText('Total Complaints')).toBeInTheDocument()
    expect(screen.getByText('Pending Review')).toBeInTheDocument()
    expect(screen.getByText('Under Review', { selector: 'p' })).toBeInTheDocument()
  })

  it('should display all complaint IDs', () => {
    render(<StaffDashboard />)

    expect(screen.getByText('HV001')).toBeInTheDocument()
    expect(screen.getByText('HV002')).toBeInTheDocument()
    expect(screen.getByText('HV003')).toBeInTheDocument()
  })

  it('should display complaint categories and statuses', () => {
    render(<StaffDashboard />)

    expect(screen.getByText('Harassment')).toBeInTheDocument()
    expect(screen.getByText('Misconduct')).toBeInTheDocument()
    expect(screen.getByText('Discrimination')).toBeInTheDocument()

    expect(screen.getAllByText('Pending')).toHaveLength(2)
    expect(screen.getByText('Under Review', { selector: 'td' })).toBeInTheDocument()
  })
})
