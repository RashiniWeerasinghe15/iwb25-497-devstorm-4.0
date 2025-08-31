import React, { useState } from 'react'
import apiService from '../services/api'

export default function Contact() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
    inquiry_type: 'general'
  })
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState('')
  const [error, setError] = useState('')

  function onChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
    if (error) setError('')
    if (success) setSuccess('')
  }

  async function onSubmit(e) {
    e.preventDefault()
    setLoading(true)
    setError('')
    setSuccess('')

    try {
      await apiService.submitContact(form)
      setSuccess('Thank you for your message! We will get back to you soon.')
      setForm({
        name: '',
        email: '',
        phone: '',
        subject: '',
        message: '',
        inquiry_type: 'general'
      })
    } catch (err) {
      setError('Failed to send message. Please try again.')
      console.error('Contact form error:', err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container">
      <div className="form-card">
        <h2>Contact KindPaws</h2>
        <p className="small" style={{ marginBottom: 20, textAlign: 'center' }}>
          Have questions about adoption, volunteering, or our services? We'd love to hear from you!
        </p>

        {success && (
          <div style={{
            color: 'green',
            marginBottom: 15,
            padding: 10,
            backgroundColor: '#e6ffe6',
            borderRadius: 5,
            border: '1px solid #ccffcc'
          }}>
            {success}
          </div>
        )}

        {error && (
          <div style={{
            color: 'crimson',
            marginBottom: 15,
            padding: 10,
            backgroundColor: '#ffe6e6',
            borderRadius: 5,
            border: '1px solid #ffcccc'
          }}>
            {error}
          </div>
        )}

        <form onSubmit={onSubmit}>
          <div className="field">
            <label>Inquiry Type</label>
            <select
              className="input"
              name="inquiry_type"
              value={form.inquiry_type}
              onChange={onChange}
              disabled={loading}
            >
              <option value="general">General Inquiry</option>
              <option value="adoption">Adoption Question</option>
              <option value="volunteer">Volunteer Opportunity</option>
              <option value="donation">Donation Information</option>
              <option value="partnership">Partnership</option>
              <option value="complaint">Complaint</option>
            </select>
          </div>

          <div className="grid-2">
            <div className="field">
              <label>Name *</label>
              <input
                className="input"
                name="name"
                value={form.name}
                onChange={onChange}
                required
                disabled={loading}
                placeholder="Your full name"
              />
            </div>
            <div className="field">
              <label>Email *</label>
              <input
                className="input"
                name="email"
                type="email"
                value={form.email}
                onChange={onChange}
                required
                disabled={loading}
                placeholder="Your email address"
              />
            </div>
          </div>

          <div className="grid-2">
            <div className="field">
              <label>Phone Number</label>
              <input
                className="input"
                name="phone"
                type="tel"
                value={form.phone}
                onChange={onChange}
                disabled={loading}
                placeholder="Your phone number"
              />
            </div>
            <div className="field">
              <label>Subject</label>
              <input
                className="input"
                name="subject"
                value={form.subject}
                onChange={onChange}
                disabled={loading}
                placeholder="Brief subject line"
              />
            </div>
          </div>

          <div className="field">
            <label>Message *</label>
            <textarea
              className="input"
              name="message"
              value={form.message}
              onChange={onChange}
              rows={6}
              required
              disabled={loading}
              placeholder="Please provide details about your inquiry..."
            />
          </div>

          <div style={{ display: 'flex', gap: 8, marginTop: 20 }}>
            <button
              className="btn"
              type="submit"
              disabled={loading}
              style={{
                opacity: loading ? 0.7 : 1,
                cursor: loading ? 'not-allowed' : 'pointer'
              }}
            >
              {loading ? 'Sending...' : 'Send Message'}
            </button>
          </div>
        </form>

        <div style={{ marginTop: 30, padding: 20, backgroundColor: '#f8f9fa', borderRadius: 8 }}>
          <h3 style={{ marginTop: 0 }}>Other Ways to Reach Us</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 15 }}>
            <div>
              <strong>📧 Email</strong>
              <div className="small">hello@kindpaws.org</div>
            </div>
            <div>
              <strong>📞 Phone</strong>
              <div className="small">+94 71 000 0000</div>
            </div>
            <div>
              <strong>📍 Address</strong>
              <div className="small">123 Pet Street<br />Colombo, Sri Lanka</div>
            </div>
            <div>
              <strong>🕒 Hours</strong>
              <div className="small">Mon-Fri: 9AM-6PM<br />Sat-Sun: 10AM-4PM</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
