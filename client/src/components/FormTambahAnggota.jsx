import { useState } from 'react'
import { parseAnggotaAi } from '../api'

const formKosong = {
  nama: '',
  trainerId: '',
  totalFans: '',
  monthlyGain: '0',
  status: 'Aktif',
}

// Controlled component + Human-in-the-Loop AI draft (AI hanya mengisi draf, user wajib konfirmasi & simpan)
function FormTambahAnggota({ onTambah }) {
  const [form, setForm] = useState(formKosong)
  const [teksAi, setTeksAi] = useState('')
  const [memprosesAi, setMemprosesAi] = useState(false)
  const [errorAi, setErrorAi] = useState('')
  const [drafDariAi, setDrafDariAi] = useState(false)
  const [catatanAi, setCatatanAi] = useState([])

  const ubah = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const buatDrafAi = async () => {
    if (teksAi.trim().length < 5) {
      setErrorAi('Masukkan teks pendaftaran minimal 5 karakter terlebih dahulu.')
      return
    }
    setMemprosesAi(true)
    setErrorAi('')
    try {
      const hasil = await parseAnggotaAi(teksAi.trim())
      const d = hasil.draft
      setForm({
        nama: d.nama ?? '',
        trainerId: d.trainerId ?? '',
        totalFans: String(d.totalFans ?? 0),
        monthlyGain: String(d.monthlyGain ?? 0),
        status: d.status ?? 'Aktif',
      })
      setCatatanAi(Array.isArray(hasil.catatan) ? hasil.catatan : [])
      setDrafDariAi(true)
    } catch (err) {
      setErrorAi(err.message)
      setDrafDariAi(false)
      setCatatanAi([])
    } finally {
      setMemprosesAi(false)
    }
  }

  const kirim = async (e) => {
    e.preventDefault()
    const berhasil = await onTambah({
      nama: form.nama.trim(),
      trainerId: form.trainerId,
      totalFans: Number(form.totalFans),
      monthlyGain: Number(form.monthlyGain || 0),
      status: form.status,
    })
    if (berhasil) {
      setForm(formKosong)
      setTeksAi('')
      setDrafDariAi(false)
      setCatatanAi([])
      setErrorAi('')
    }
  }

  return (
    <section id="tambah" className="mb-5">
      <div className="section-title"><h2>Tambah Anggota</h2></div>

      <div className="card card-body mb-3 ai-helper-box">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
          <div>
            <span className="badge text-bg-dark me-2">
              <i className="bi bi-stars me-1"></i>AI Helper (Gemini)
            </span>
            <strong className="small">Ekstrak Draf Otomatis dari Teks Bebas (Human-in-the-Loop)</strong>
          </div>
          <span className="small text-muted-2">Hasil AI hanya mengisi draf, tidak langsung tersimpan</span>
        </div>

        <label className="form-label small text-muted-2 mb-1" htmlFor="teksAi">
          Tempel pesan pendaftaran anggota (contoh dari Discord/WhatsApp):
        </label>
        <textarea
          id="teksAi"
          className="form-control mb-2"
          rows="2"
          value={teksAi}
          onChange={(e) => setTeksAi(e.target.value)}
          placeholder="Contoh: Halo admin, mau gabung club. Nama Kitasan, ID 987654321, total fans 3400 juta, monthly gain 250 juta, status aktif."
        />

        <div className="d-flex flex-wrap align-items-center gap-2">
          <button
            type="button"
            className="btn btn-dark btn-sm"
            onClick={buatDrafAi}
            disabled={memprosesAi}
          >
            {memprosesAi ? (
              <>
                <span className="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>
                Menganalisis dengan Gemini...
              </>
            ) : (
              <>
                <i className="bi bi-magic me-1"></i>Buat Draf dengan AI
              </>
            )}
          </button>
          {drafDariAi && (
            <button
              type="button"
              className="btn btn-outline-secondary btn-sm"
              onClick={() => {
                setForm(formKosong)
                setDrafDariAi(false)
                setCatatanAi([])
              }}
            >
              Reset Draf
            </button>
          )}
        </div>

        {errorAi && (
          <div className="alert alert-danger py-2 px-3 small mt-3 mb-0" role="alert">
            <i className="bi bi-exclamation-octagon me-2"></i>
            {errorAi}
          </div>
        )}

        {drafDariAi && (
          <div className="alert alert-warning py-2 px-3 small mt-3 mb-0" role="status">
            <div className="fw-semibold">
              <i className="bi bi-person-check me-1"></i>
              Draf diisi oleh AI (Gemini) — belum tersimpan ke database.
            </div>
            <div>
              Periksa kembali seluruh kolom form di bawah, ubah jika perlu, lalu tekan tombol <strong>Konfirmasi &amp; Simpan Draf</strong>.
            </div>
            {catatanAi.length > 0 && (
              <ul className="mb-0 mt-1 ps-3">
                {catatanAi.map((c, idx) => (
                  <li key={idx}>{c}</li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>

      <form className="card card-body row g-3 mx-0" onSubmit={kirim}>
        <div className="col-md-4">
          <label className="form-label" htmlFor="nama">Nama Trainer</label>
          <input id="nama" name="nama" className="form-control" value={form.nama} onChange={ubah} minLength={2} maxLength={30} placeholder="Contoh: Hikaru" required />
        </div>
        <div className="col-md-4">
          <label className="form-label" htmlFor="trainerId">Trainer ID</label>
          <input id="trainerId" name="trainerId" className="form-control" value={form.trainerId} onChange={ubah} pattern="[0-9]{9,12}" title="9–12 digit angka" placeholder="9–12 digit angka" required />
        </div>
        <div className="col-md-4">
          <label className="form-label" htmlFor="totalFans">Total Fans (juta)</label>
          <input id="totalFans" name="totalFans" type="number" min="0" className="form-control" value={form.totalFans} onChange={ubah} placeholder="Contoh: 2500" required />
        </div>
        <div className="col-md-4">
          <label className="form-label" htmlFor="monthlyGain">Monthly Gain (juta)</label>
          <input id="monthlyGain" name="monthlyGain" type="number" min="0" className="form-control" value={form.monthlyGain} onChange={ubah} placeholder="Contoh: 150" required />
        </div>
        <div className="col-md-4">
          <label className="form-label" htmlFor="status">Status</label>
          <select id="status" name="status" className="form-select" value={form.status} onChange={ubah}>
            <option>Aktif</option>
            <option>Jarang Aktif</option>
            <option>Nonaktif</option>
          </select>
        </div>
        <div className="col-12">
          <button type="submit" className="btn btn-gradient">
            <i className={`bi ${drafDariAi ? 'bi-check2-circle' : 'bi-person-plus'} me-1`}></i>
            {drafDariAi ? 'Konfirmasi & Simpan Draf' : 'Tambah'}
          </button>
        </div>
      </form>
    </section>
  )
}

export default FormTambahAnggota
