import { useEffect, useState } from 'react'
import {
  ambilAnggota,
  buatAnggota,
  clearAuthSession,
  getSavedUser,
  hapusAnggotaApi,
  setAuthSession,
  ubahAnggota,
} from './api'
import AuthForm from './components/AuthForm'
import BannerClub from './components/BannerClub'
import DaftarAnggota from './components/DaftarAnggota'
import FormTambahAnggota from './components/FormTambahAnggota'
import HeaderAplikasi from './components/HeaderAplikasi'
import KembaliKeAtas from './components/KembaliKeAtas'
import KomunitasLink from './components/KomunitasLink'
import RingkasanStatistik from './components/RingkasanStatistik'

function App() {
  // State autentikasi JWT
  const [user, setUser] = useState(() => getSavedUser())
  const [authNotice, setAuthNotice] = useState('')

  // State utama: daftar anggota (dari API) + pencarian + status loading/error
  const [anggota, setAnggota] = useState([])
  const [cari, setCari] = useState('')
  const [memuat, setMemuat] = useState(false)
  const [error, setError] = useState('')

  const keluarSesi = (pesan = '') => {
    clearAuthSession()
    setUser(null)
    setAnggota([])
    setCari('')
    setError('')
    setAuthNotice(pesan)
  }

  const tanganiErrorApi = (e) => {
    if (e.status === 401) {
      keluarSesi('Sesi login telah berakhir atau tidak valid. Silakan masuk kembali.')
      return
    }
    setError(e.message)
  }

  // Ambil data dari backend saat user sudah login
  useEffect(() => {
    if (!user) return
    let aktif = true
    setMemuat(true)
    setError('')

    ambilAnggota()
      .then((data) => {
        if (aktif) setAnggota(data)
      })
      .catch((e) => {
        if (aktif) tanganiErrorApi(e)
      })
      .finally(() => {
        if (aktif) setMemuat(false)
      })

    return () => {
      aktif = false
    }
  }, [user])

  const handleAuthSuccess = ({ accessToken, user: userData }) => {
    setAuthSession(accessToken, userData)
    setAuthNotice('')
    setUser(userData)
  }

  // Setiap aksi memanggil API; state diperbarui hanya jika server berhasil
  const tambahAnggota = async (dataBaru) => {
    try {
      const dibuat = await buatAnggota(dataBaru)
      setAnggota((sebelumnya) => [dibuat, ...sebelumnya])
      setError('')
      return true
    } catch (e) {
      tanganiErrorApi(e)
      return false
    }
  }

  const ubahAnggotaData = async (id, perubahan) => {
    try {
      const diubah = await ubahAnggota(id, perubahan)
      setAnggota((sebelumnya) => sebelumnya.map((a) => (a.id === id ? diubah : a)))
      setError('')
      return true
    } catch (e) {
      tanganiErrorApi(e)
      return false
    }
  }

  const hapusAnggota = async (id) => {
    try {
      await hapusAnggotaApi(id)
      setAnggota((sebelumnya) => sebelumnya.filter((a) => a.id !== id))
      setError('')
    } catch (e) {
      tanganiErrorApi(e)
    }
  }

  const anggotaTampil = anggota.filter((a) =>
    a.nama.toLowerCase().includes(cari.toLowerCase()),
  )

  return (
    <div className="app-shell">
      <HeaderAplikasi user={user} onLogout={() => keluarSesi()} />
      <main className="container py-4 app-main">
        {!user ? (
          <AuthForm onAuthSuccess={handleAuthSuccess} notice={authNotice} />
        ) : (
          <>
            <BannerClub />
            <RingkasanStatistik anggota={anggota} />
            {error && (
              <div className="alert alert-danger d-flex justify-content-between align-items-center" role="alert">
                <span><i className="bi bi-exclamation-triangle me-2"></i>{error}</span>
                <button type="button" className="btn-close" aria-label="Tutup" onClick={() => setError('')}></button>
              </div>
            )}
            <FormTambahAnggota onTambah={tambahAnggota} />
            <DaftarAnggota
              anggota={anggotaTampil}
              jumlahSemua={anggota.length}
              cari={cari}
              onCari={setCari}
              memuat={memuat}
              onUbah={ubahAnggotaData}
              onHapus={hapusAnggota}
            />
            <KomunitasLink />
          </>
        )}
      </main>
      <footer className="app-footer">
        <div className="container d-flex flex-column flex-md-row justify-content-between align-items-center gap-2 text-center text-md-start">
          <span><strong>Everlasting Community</strong> · Uma Musume Club</span>
          <span className="small">&copy; {new Date().getFullYear()} Everlasting Community. Perancangan &amp; Pemrograman Web.</span>
        </div>
      </footer>
      {user && <KembaliKeAtas />}
    </div>
  )
}

export default App
