import { useState } from 'react'
import { loginUser, registerUser } from '../api'

function AuthForm({ onAuthSuccess, notice }) {
  const [mode, setMode] = useState('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const isRegister = mode === 'register'

  const gantiMode = (modeBaru) => {
    setMode(modeBaru)
    setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const payload = { email: email.trim(), password }
      const result = isRegister ? await registerUser(payload) : await loginUser(payload)
      onAuthSuccess(result)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="auth-wrapper py-4">
      <div className="card auth-card mx-auto">
        <div className="card-body p-4 p-md-5">
          <div className="text-center mb-4">
            <img src="/logo.png" alt="Logo Everlasting Community" className="auth-logo mb-3" />
            <div>
              <span className="tag mb-2">Everlasting Community</span>
            </div>
            <h1 className="h3 mb-1">{isRegister ? 'Daftar Akun Baru' : 'Selamat Datang'}</h1>
            <p className="text-muted-2 small mb-0">
              {isRegister
                ? 'Buat akun untuk mengelola data anggota club.'
                : 'Masuk untuk mengakses dan mengelola anggota club.'}
            </p>
          </div>

          <div className="btn-group w-100 mb-4" role="group" aria-label="Pilih mode autentikasi">
            <button
              type="button"
              className={`btn ${!isRegister ? 'btn-gradient' : 'btn-outline-secondary'}`}
              onClick={() => gantiMode('login')}
            >
              Masuk
            </button>
            <button
              type="button"
              className={`btn ${isRegister ? 'btn-gradient' : 'btn-outline-secondary'}`}
              onClick={() => gantiMode('register')}
            >
              Daftar
            </button>
          </div>

          {notice && !error && (
            <div className="alert alert-warning py-2 small" role="status">
              <i className="bi bi-info-circle me-2"></i>
              {notice}
            </div>
          )}

          {error && (
            <div className="alert alert-danger py-2 small" role="alert">
              <i className="bi bi-exclamation-triangle me-2"></i>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="d-grid gap-3">
            <div>
              <label className="form-label" htmlFor="auth-email">Email</label>
              <input
                id="auth-email"
                type="email"
                className="form-control"
                placeholder="nama@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
              />
            </div>

            <div>
              <label className="form-label" htmlFor="auth-password">Password</label>
              <input
                id="auth-password"
                type="password"
                className="form-control"
                placeholder={isRegister ? 'Minimal 8 karakter' : 'Masukkan password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={isRegister ? 8 : 1}
                maxLength={72}
                autoComplete={isRegister ? 'new-password' : 'current-password'}
                required
              />
              {isRegister && (
                <div className="form-text">Password minimal 8 karakter dan disimpan dalam bentuk hash bcrypt.</div>
              )}
            </div>

            <button type="submit" className="btn btn-gradient py-2 mt-1" disabled={loading}>
              {loading ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>
                  Memproses...
                </>
              ) : isRegister ? (
                <>
                  <i className="bi bi-person-plus me-2"></i>Daftar Sekarang
                </>
              ) : (
                <>
                  <i className="bi bi-box-arrow-in-right me-2"></i>Masuk
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </section>
  )
}

export default AuthForm
