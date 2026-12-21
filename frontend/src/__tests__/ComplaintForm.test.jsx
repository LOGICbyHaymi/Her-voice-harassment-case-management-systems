import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import ComplaintForm from '../pages/complaintForm'

describe('HerVoice Complaint Form', () => {
  it('should display the complaint heading', () => {
    render(<ComplaintForm />)
    expect(screen.getByRole('heading', { name: 'Submit a Complaint' })).toBeInTheDocument()
  })

  it('should display Full Name input', () => {
    render(<ComplaintForm />)
    expect(screen.getByPlaceholderText('Enter your full name')).toBeInTheDocument()
  })

  it('should display Student ID input', () => {
    render(<ComplaintForm />)
    expect(screen.getByPlaceholderText('Enter your student ID')).toBeInTheDocument()
  })

  it('should display complaint category options', () => {
    render(<ComplaintForm />)
    expect(screen.getByRole('option', { name: 'Harassment' })).toBeInTheDocument()
    expect(screen.getByRole('option', { name: 'Misconduct' })).toBeInTheDocument()
    expect(screen.getByRole('option', { name: 'Discrimination' })).toBeInTheDocument()
  })

  it('should display Submit Complaint button', () => {
    render(<ComplaintForm />)
    expect(screen.getByRole('button', { name: 'Submit Complaint' })).toBeInTheDocument()
  })
})