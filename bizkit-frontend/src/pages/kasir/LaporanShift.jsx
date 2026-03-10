import { useState, useEffect } from 'react'
import KasirLayout from '../../components/KasirLayout'
import api from '../../api/axios'

const formatRp = (n) => 'Rp ' + Number(n || 0).toLocaleString('id-ID')
const formatDateTime = (str) => {
  if (!str) return '-'
  return new Date(str).toLocaleString('id-ID', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit'
  })
}
const formatDuration = (start, end) => {
  if (!start) return '-'
  const s = new Date(start)
  const e = end ? new Date(end) : new Date()
  const diff = Math.floor((e - s) / 1000 / 60)
  const h = Math.floor(diff / 60)
  const m = diff % 60
  return `${h}j ${m}m`
}
const isZeroTime = (t) => !t || t.startsWith('0001')

// ── Open Shift Modal ────────────────────────────────────────────────────────
function OpenShiftModal({ onClose, onSuccess }) {
  const [cashIn, setCashIn] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const shortcuts = [50000, 100000, 200000, 500000]

  const handleOpen = async () => {
    if (!cashIn || Number(cashIn) < 0) { setError('Modal awal wajib diisi'); return }
    setLoading(true)
    setError('')
    try {
      const res = await api.post('/shifts/open', { cash_in: Number(cashIn) })
      onSuccess(res.data?.data)
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal membuka shift')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative bg-white w-full sm:max-w-sm rounded-t-3xl sm:rounded-2xl shadow-2xl p-6">
        <div className="text-center mb-5">
          <div className="w-14 h-14 bg-emerald-100 rounded-2xl flex items-center justify-center mx-auto mb-3">
            <svg className="w-7 h-7 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h2 className="text-lg font-bold text-gray-800">Buka Shift</h2>
          <p className="text-sm text-gray-400">Masukkan jumlah uang di kasir saat ini</p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-600">{error}</div>
        )}

        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-1.5">Modal Awal</label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">Rp</span>
            <input
              type="number"
              value={cashIn}
              onChange={e => setCashIn(e.target.value)}
              placeholder="0"
              className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400 text-right font-semibold"
            />
          </div>
        </div>

        {/* Shortcuts */}
        <div className="grid grid-cols-4 gap-2 mb-5">
          {shortcuts.map(v => (
            <button key={v} onClick={() => setCashIn(String(v))}
              className={`py-1.5 rounded-lg text-xs font-medium border transition ${
                Number(cashIn) === v
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'border-gray-200 text-gray-600 hover:border-emerald-400'
              }`}>
              {v >= 1000 ? `${v/1000}rb` : v}
            </button>
          ))}
        </div>

        <div className="flex gap-3">
          <button onClick={onClose}
            className="flex-1 py-3 border border-gray-200 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-50 transition">
            Batal
          </button>
          <button onClick={handleOpen} disabled={loading}
            className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-300 text-white rounded-xl text-sm font-semibold transition">
            {loading ? 'Membuka...' : 'Buka Shift'}
          </button>
        </div>
      </div>
    </div>
  )
}

// ── Close Shift Modal ───────────────────────────────────────────────────────
function CloseShiftModal({ shift, summary, onClose, onSuccess }) {
  const [cashOut, setCashOut] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const expectedCash = (shift?.cash_in || shift?.CashIn || 0) + (summary?.total_sales || 0)
  const selisih = cashOut ? Number(cashOut) - expectedCash : null

  const handleClose = async () => {
    if (!cashOut || Number(cashOut) < 0) { setError('Uang akhir wajib diisi'); return }
    setLoading(true)
    setError('')
    try {
      const res = await api.post('/shifts/close', { cash_out: Number(cashOut) })
      onSuccess(res.data?.data)
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal menutup shift')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative bg-white w-full sm:max-w-sm rounded-t-3xl sm:rounded-2xl shadow-2xl p-6">
        <div className="text-center mb-5">
          <div className="w-14 h-14 bg-red-100 rounded-2xl flex items-center justify-center mx-auto mb-3">
            <svg className="w-7 h-7 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.636 18.364a9 9 0 010-12.728m12.728 0a9 9 0 010 12.728M12 8v4l3 3" />
            </svg>
          </div>
          <h2 className="text-lg font-bold text-gray-800">Tutup Shift</h2>
          <p className="text-sm text-gray-400">Hitung dan masukkan uang di kasir sekarang</p>
        </div>

        {/* Ringkasan shift */}
        <div className="bg-gray-50 rounded-2xl p-4 mb-4 space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Modal Awal</span>
            <span className="font-medium">{formatRp(shift?.cash_in || shift?.CashIn)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Total Penjualan</span>
            <span className="font-medium text-emerald-600">{formatRp(summary?.total_sales)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Total Transaksi</span>
            <span className="font-medium">{summary?.total_trx || 0}x</span>
          </div>
          <div className="flex justify-between text-sm font-semibold border-t border-gray-200 pt-2">
            <span className="text-gray-700">Ekspektasi Kas</span>
            <span>{formatRp(expectedCash)}</span>
          </div>
        </div>

        {error && (
          <div className="mb-3 p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-600">{error}</div>
        )}

        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-1.5">Uang di Kasir Sekarang</label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">Rp</span>
            <input
              type="number"
              value={cashOut}
              onChange={e => setCashOut(e.target.value)}
              placeholder="0"
              className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400 text-right font-semibold"
            />
          </div>
          {selisih !== null && (
            <p className={`text-xs mt-1.5 font-medium ${selisih >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>
              {selisih >= 0 ? `+${formatRp(selisih)} lebih` : `${formatRp(Math.abs(selisih))} kurang`}
            </p>
          )}
        </div>

        <div className="flex gap-3">
          <button onClick={onClose}
            className="flex-1 py-3 border border-gray-200 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-50 transition">
            Batal
          </button>
          <button onClick={handleClose} disabled={loading}
            className="flex-1 py-3 bg-red-500 hover:bg-red-600 disabled:bg-red-300 text-white rounded-xl text-sm font-semibold transition">
            {loading ? 'Menutup...' : 'Tutup Shift'}
          </button>
        </div>
      </div>
    </div>
  )
}

// ── Main Page ───────────────────────────────────────────────────────────────
export default function LaporanShift() {
  const [activeShift, setActiveShift] = useState(null)
  const [summary, setSummary] = useState(null)
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)
  const [showOpen, setShowOpen] = useState(false)
  const [showClose, setShowClose] = useState(false)
  const [selectedHistory, setSelectedHistory] = useState(null)

  const fetchData = async () => {
    setLoading(true)
    try {
      const [activeRes, historyRes] = await Promise.allSettled([
        api.get('/shifts/active'),
        api.get('/shifts/history'),
      ])

      const shift = activeRes.status === 'fulfilled'
        ? activeRes.value.data?.data || null
        : null
      setActiveShift(shift)

      // Ambil summary kalau ada shift aktif
      if (shift?.ID || shift?.id) {
        try {
          const sumRes = await api.get(`/shifts/${shift.ID || shift.id}/summary`)
          setSummary(sumRes.data?.data || null)
        } catch {}
      }

      const hist = historyRes.status === 'fulfilled'
        ? historyRes.value.data?.data || []
        : []
      setHistory(Array.isArray(hist) ? hist : [])
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchData() }, [])

  const handleOpenSuccess = (shift) => {
    setShowOpen(false)
    setActiveShift(shift)
    fetchData()
  }

  const handleCloseSuccess = () => {
    setShowClose(false)
    setActiveShift(null)
    setSummary(null)
    fetchData()
  }

  const isShiftActive = activeShift && (activeShift.ID || activeShift.id) &&
    isZeroTime(activeShift.end_time || activeShift.EndTime)

  return (
    <KasirLayout title="Laporan Shift">
      <div className="max-w-2xl mx-auto space-y-4">

        {loading ? (
          <div className="flex justify-center py-16">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-500" />
          </div>
        ) : (
          <>
            {/* ── Status Shift Aktif ── */}
            {isShiftActive ? (
              <div className="bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-2xl p-5 text-white">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="w-2 h-2 bg-white rounded-full animate-pulse" />
                      <span className="text-sm font-medium opacity-90">Shift Sedang Berjalan</span>
                    </div>
                    <h2 className="text-xl font-bold">
                      {activeShift.User?.Name || activeShift.user?.name || 'Kasir'}
                    </h2>
                    <p className="text-sm opacity-75 mt-0.5">
                      Mulai: {formatDateTime(activeShift.start_time || activeShift.StartTime)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs opacity-75">Durasi</p>
                    <p className="text-lg font-bold">
                      {formatDuration(activeShift.start_time || activeShift.StartTime, null)}
                    </p>
                  </div>
                </div>

                {/* Summary shift aktif */}
                <div className="grid grid-cols-3 gap-3 mb-4">
                  <div className="bg-white/20 rounded-xl p-3 text-center">
                    <p className="text-xs opacity-75 mb-0.5">Modal Awal</p>
                    <p className="font-bold text-sm">{formatRp(activeShift.cash_in || activeShift.CashIn)}</p>
                  </div>
                  <div className="bg-white/20 rounded-xl p-3 text-center">
                    <p className="text-xs opacity-75 mb-0.5">Penjualan</p>
                    <p className="font-bold text-sm">{formatRp(summary?.total_sales)}</p>
                  </div>
                  <div className="bg-white/20 rounded-xl p-3 text-center">
                    <p className="text-xs opacity-75 mb-0.5">Transaksi</p>
                    <p className="font-bold text-sm">{summary?.total_trx || 0}x</p>
                  </div>
                </div>

                <button onClick={() => setShowClose(true)}
                  className="w-full py-3 bg-white text-emerald-600 rounded-xl text-sm font-bold hover:bg-emerald-50 transition">
                  Tutup Shift Sekarang
                </button>
              </div>
            ) : (
              /* ── Tidak ada shift aktif ── */
              <div className="bg-white rounded-2xl border border-gray-100 p-6 text-center">
                <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-3">
                  <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                      d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <h3 className="font-semibold text-gray-700 mb-1">Belum Ada Shift Aktif</h3>
                <p className="text-sm text-gray-400 mb-4">Buka shift untuk mulai menerima transaksi</p>
                <button onClick={() => setShowOpen(true)}
                  className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-sm font-semibold transition">
                  Buka Shift Sekarang
                </button>
              </div>
            )}

            {/* ── Riwayat Shift ── */}
            <div>
              <h3 className="text-sm font-semibold text-gray-700 mb-3">Riwayat Shift</h3>
              {history.filter(s => !isZeroTime(s.end_time || s.EndTime)).length === 0 ? (
                <div className="bg-white rounded-2xl border border-gray-100 py-8 text-center">
                  <p className="text-sm text-gray-400">Belum ada riwayat shift</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {history
                    .filter(s => !isZeroTime(s.end_time || s.EndTime))
                    .map((s, idx) => {
                      const diff = s.Difference || s.difference || 0
                      return (
                        <button key={s.ID || s.id || idx}
                          onClick={() => setSelectedHistory(s)}
                          className="w-full bg-white rounded-2xl border border-gray-100 p-4 hover:border-emerald-300 hover:shadow-sm transition text-left"
                        >
                          <div className="flex items-start justify-between">
                            <div>
                              <p className="text-sm font-semibold text-gray-800">
                                {s.User?.Name || s.user?.name || 'Kasir'}
                              </p>
                              <p className="text-xs text-gray-400 mt-0.5">
                                {formatDateTime(s.start_time || s.StartTime)} →{' '}
                                {formatDateTime(s.end_time || s.EndTime)}
                              </p>
                              <p className="text-xs text-gray-400 mt-0.5">
                                Durasi: {formatDuration(s.start_time || s.StartTime, s.end_time || s.EndTime)}
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="text-sm font-bold text-gray-800">
                                {formatRp(s.cash_out || s.CashOut)}
                              </p>
                              <span className={`text-xs font-medium ${diff >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>
                                {diff >= 0 ? `+${formatRp(diff)}` : `-${formatRp(Math.abs(diff))}`}
                              </span>
                            </div>
                          </div>
                        </button>
                      )
                    })}
                </div>
              )}
            </div>
          </>
        )}
      </div>

      {/* Modals */}
      {showOpen && (
        <OpenShiftModal onClose={() => setShowOpen(false)} onSuccess={handleOpenSuccess} />
      )}
      {showClose && isShiftActive && (
        <CloseShiftModal
          shift={activeShift}
          summary={summary}
          onClose={() => setShowClose(false)}
          onSuccess={handleCloseSuccess}
        />
      )}
    </KasirLayout>
  )
}