import React, { useEffect, useMemo, useState } from 'react'
import { ADMIN_PIN } from '../config'

function download(filename, text) {
  const el = document.createElement('a')
  el.setAttribute('href', 'data:application/json;charset=utf-8,' + encodeURIComponent(text))
  el.setAttribute('download', filename)
  el.style.display = 'none'
  document.body.appendChild(el)
  el.click()
  document.body.removeChild(el)
}

export default function Admin() {
  const [auth, setAuth] = useState(false)
  const [pin, setPin] = useState('')

  const [tab, setTab] = useState('katalog') // 'katalog' | 'ongkir'

  const [items, setItems] = useState([])
  const [areas, setAreas] = useState([])

  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({ 'Nama Menu': '', 'Isi': '', 'Harga': 'Rp 5.000', 'Kategori': '', 'Image': '' })

  useEffect(() => {
    fetch('/data/katalog.json').then(r => r.json()).then(setItems)
    fetch('/data/delivery.json').then(r => r.json()).then(setAreas).catch(()=> setAreas([]))
  }, [])

  const categories = useMemo(() => Array.from(new Set(items.map(x => x.Kategori).filter(Boolean))).sort(), [items])

  // ===== KATALOG: UPLOAD GAMBAR =====
  const onSelectImage = (file) => {
    if (!file) return
    // Cara A (disarankan): path file statis
    const safe = file.name.replace(/\s+/g,'_').toLowerCase()
    setForm(f => ({ ...f, Image: `/assets/products/${safe}` }))

    // Cara B (opsional): embed base64 untuk langsung tampil tanpa unggah terpisah
    // const reader = new FileReader()
    // reader.onload = () => setForm(f => ({ ...f, Image: reader.result })) // data URL
    // reader.readAsDataURL(file)
  }

  const onSaveItem = () => {
    const clean = { ...form }
    if (editing === null) setItems(prev => [...prev, clean])
    else setItems(prev => prev.map((x,i)=> i===editing ? clean : x))
    setForm({ 'Nama Menu': '', 'Isi': '', 'Harga': 'Rp 5.000', 'Kategori': '', 'Image': '' })
    setEditing(null)
  }

  const onEdit = (idx) => { setEditing(idx); setForm(items[idx]) }
  const onDelete = (idx) => { if (confirm('Hapus item ini?')) setItems(prev => prev.filter((_,i)=>i!==idx)) }

  const exportKatalog = () => {
    const withNum = items.map(x => ({
      ...x,
      HargaNumber: parseInt(String(x.Harga).replace(/\D/g,'')) || 5000
    }))
    download('katalog.json', JSON.stringify(withNum, null, 2))
    alert('File katalog.json terunduh. Ganti file di /public/data/ pada hosting/repo.')
  }

  // ===== ONGKIR =====
  const addArea = () => setAreas(a => [...a, { name: '', fee: 0 }])
  const removeArea = (idx) => setAreas(a => a.filter((_,i)=> i!==idx))
  const exportAreas = () => {
    download('delivery.json', JSON.stringify(areas, null, 2))
    alert('File delivery.json terunduh. Ganti file di /public/data/delivery.json pada hosting/repo.')
  }

  if (!auth) {
    return (
      <div className="min-h-screen grid place-items-center bg-neutral-50">
        <div className="bg-white border border-slate-200 rounded-2xl p-8 shadow w-[420px] max-w-[92vw]">
          <h1 className="text-xl font-semibold">Login Admin</h1>
          <p className="text-sm text-slate-500 mt-1">Masukkan PIN untuk mengelola katalog & ongkir.</p>
          <input value={pin} onChange={e=>setPin(e.target.value)} type="password" placeholder="PIN"
                 className="mt-4 w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500" />
          <button onClick={()=> setAuth(pin===ADMIN_PIN)} className="mt-4 w-full px-4 py-2.5 rounded-xl bg-emerald-600 text-white font-semibold hover:bg-emerald-700">
            Masuk
          </button>
          <a href="/" className="block text-center text-sm text-slate-500 mt-4 hover:underline">← Kembali</a>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-neutral-50">
      <header className="sticky top-0 z-50 bg-white/80 border-b border-slate-200 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center gap-3">
          <img src="/assets/logo.png" alt="Sayur5" className="w-8 h-8 rounded-md" />
          <div className="font-semibold text-lg">Panel Admin</div>
          <div className="ml-auto flex items-center gap-2">
            <button onClick={()=>setTab('katalog')} className={`px-3 py-2 rounded-lg ${tab==='katalog'?'bg-emerald-600 text-white':'border'}`}>Katalog</button>
            <button onClick={()=>setTab('ongkir')} className={`px-3 py-2 rounded-lg ${tab==='ongkir'?'bg-emerald-600 text-white':'border'}`}>Ongkir</button>
            <a href="/" className="px-3 py-2 rounded-lg border">← Lihat Situs</a>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6">
        {tab==='katalog' && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow">
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h2 className="font-semibold mb-2">{editing===null ? 'Tambah Produk' : 'Edit Produk'}</h2>
                {['Nama Menu','Isi','Harga','Kategori'].map(k => (
                  <div key={k} className="mb-3">
                    <label className="text-sm text-slate-600">{k}</label>
                    <input value={form[k] || ''} onChange={e=>setForm({...form, [k]: e.target.value})}
                      className="mt-1 w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500" />
                  </div>
                ))}
                <div className="mb-3">
                  <label className="text-sm text-slate-600">Gambar Produk</label>
                  <input type="file" accept="image/*" onChange={e=>onSelectImage(e.target.files[0])} />
                  {form.Image && <p className="text-xs text-slate-500 mt-1">Path/Gambar: <code>{String(form.Image).slice(0,80)}...</code></p>}
                  <p className="text-xs text-slate-500 mt-1">
                    <b>Cara A:</b> simpan file ke <code>/public/assets/products/</code> dan pastikan nama file sama. <br/>
                    <b>Cara B:</b> (opsional) aktifkan mode data URL di kode untuk menyimpan langsung di JSON.
                  </p>
                </div>
                <div className="flex gap-2">
                  <button onClick={onSaveItem} className="px-4 py-2 rounded-lg bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700">
                    {editing===null ? 'Tambah' : 'Simpan'}
                  </button>
                  {editing!==null && <button onClick={()=>{setEditing(null); setForm({'Nama Menu':'','Isi':'','Harga':'Rp 5.000','Kategori':'','Image':''})}} className="px-4 py-2 rounded-lg border">Batal</button>}
                </div>
                <button onClick={exportKatalog} className="mt-4 px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-semibold">Export katalog.json</button>
              </div>

              <div>
                <h2 className="font-semibold mb-2">Katalog ({items.length})</h2>
                <div className="max-h-[480px] overflow-auto border rounded-xl">
                  <table className="w-full text-sm">
                    <thead className="bg-slate-50">
                      <tr>
                        <th className="p-2 text-left">Nama</th>
                        <th className="p-2 text-left">Harga</th>
                        <th className="p-2 text-left">Gambar</th>
                        <th className="p-2"></th>
                      </tr>
                    </thead>
                    <tbody>
                      {items.map((x,idx) => (
                        <tr key={idx} className="border-t">
                          <td className="p-2">{x['Nama Menu']}</td>
                          <td className="p-2">{x['Harga']}</td>
                          <td className="p-2">{x.Image ? '✓' : '—'}</td>
                          <td className="p-2 text-right space-x-1">
                            <button onClick={()=>onEdit(idx)} className="px-2 py-1 rounded border">Edit</button>
                            <button onClick={()=>onDelete(idx)} className="px-2 py-1 rounded border text-red-600">Hapus</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}

        {tab==='ongkir' && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow">
            <div className="flex items-center gap-3">
              <button onClick={addArea} className="px-4 py-2 rounded-lg bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700">Tambah Area</button>
              <button onClick={exportAreas} className="px-4 py-2 rounded-lg border text-sm font-semibold">Export delivery.json</button>
              <p className="text-sm text-slate-500 ml-auto">Upload file export ke <code>/public/data/delivery.json</code> pada hosting/repo.</p>
            </div>
            <div className="mt-4 space-y-3">
              {areas.map((a,idx)=>(
                <div key={idx} className="grid grid-cols-[1fr_160px_90px] gap-2 items-center">
                  <input className="px-3 py-2 rounded-lg border" value={a.name} onChange={e=>setAreas(s=>s.map((x,i)=> i===idx? {...x, name:e.target.value}:x))} placeholder="Nama area"/>
                  <input className="px-3 py-2 rounded-lg border" value={a.fee} onChange={e=>setAreas(s=>s.map((x,i)=> i===idx? {...x, fee: parseInt(e.target.value||0)}:x))} placeholder="Ongkir (Rp)"/>
                  <button onClick={()=>removeArea(idx)} className="px-3 py-2 rounded-lg border text-red-600">Hapus</button>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
