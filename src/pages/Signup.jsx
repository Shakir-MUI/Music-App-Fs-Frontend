import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import api from '../api'

export default function Signup() {
  const [form, setForm] = useState({ username: '', email: '', password: '', confirm: '' })
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    if (form.password !== form.confirm) return setError('Passwords do not match')
    try {
      const res = await api.post('/auth/signup/', { username: form.username, email: form.email, password: form.password })
      localStorage.setItem('token', res.data.token)
      localStorage.setItem('user', JSON.stringify(res.data.user))
      navigate('/home')
    } catch (err) {
      setError('Signup failed: ' + JSON.stringify(err.response?.data || err.message))
    }
  }

  return (
    <div className="auth-card mx-auto mt-5" style={{maxWidth:480}}>
      <div className="card shadow">
        <div className="card-body p-4">
          <h3 className="mb-3">Create account</h3>
          <form onSubmit={submit}>
            <div className="mb-3">
              <label className="form-label">Username</label>
              <input required className="form-control" value={form.username} onChange={e=>setForm({...form, username: e.target.value})} />
            </div>
            <div className="mb-3">
              <label className="form-label">Email</label>
              <input type="email" required className="form-control" value={form.email} onChange={e=>setForm({...form, email: e.target.value})} />
            </div>
            <div className="mb-3">
              <label className="form-label">Password</label>
              <input type="password" required className="form-control" value={form.password} onChange={e=>setForm({...form, password: e.target.value})} />
            </div>
            <div className="mb-3">
              <label className="form-label">Confirm Password</label>
              <input type="password" required className="form-control" value={form.confirm} onChange={e=>setForm({...form, confirm: e.target.value})} />
            </div>
            {error && <div className="alert alert-danger">{error}</div>}
            <button className="btn btn-primary w-100">Sign up</button>
          </form>
          <div className="text-center mt-3 small" id='signup'>
            Already have an account? <Link to="/login">Sign in</Link>
          </div>
        </div>
      </div>
    </div>
  )
}