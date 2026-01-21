import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import api from '../api'

export default function Login() {
  const [form, setForm] = useState({ username: '', password: '' })
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    try {
      const res = await api.post('/auth/login/', form)
      localStorage.setItem('token', res.data.token)
      localStorage.setItem('user', JSON.stringify(res.data.user))
      navigate('/home')
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed')
    }
  }

  return (
    <div className="auth-card mx-auto mt-5" style={{maxWidth:480}}>
      <div className="card shadow">
        <div className="card-body p-4">
          <h3 className="mb-3">Sign in</h3>
          <form onSubmit={submit}>
            <div className="mb-3">
              <label className="form-label">Username</label>
              <input required className="form-control" value={form.username} onChange={e=>setForm({...form, username: e.target.value})} />
            </div>
            <div className="mb-3">
              <label className="form-label">Password</label>
              <input type="password" required className="form-control" value={form.password} onChange={e=>setForm({...form, password: e.target.value})} />
            </div>
            {error && <div className="alert alert-danger">{error}</div>}
            <button className="btn btn-primary w-100">Login</button>
          </form>
          <div className="text-center mt-3 small" id='login'>
            Don't have an account? <Link to="/signup">Sign up</Link>
          </div>
        </div>
      </div>
    </div>
  )
}