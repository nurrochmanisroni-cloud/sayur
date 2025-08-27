import React from 'react'
import { WHATSAPP_NUMBER_LINK } from '../config'

export default function Cart({open, onClose, items, setItems}) {
  const subtotal = items.reduce((s,x)=> s + (x.qty * 5000), 0)
  const [areas, setAreas] = React.useState([])
  const [area, setArea] = React.useState(null)
  React.useEffect(()=>{
    fetch('/data/delivery.json').then(r=>r.json()).then(list=>{setAreas(list);setArea(list[0]||{name:'Default',fee:0});}).catch(()=>setArea({name:'Default',fee:0}))
  },[])
  const total = subtotal + (area?.fee||0)

  const inc = (idx)=> setItems(prev => prev.map((x,i)=> i===idx? {...x, qty:x.qty+1}:x))
  const dec = (idx)=> setItems(prev => prev.map((x,i)=> i===idx? {...x, qty: Math.max(1, x.qty-1)}:x))
  const del = (idx)=> setItems(prev => prev.filter((_,i)=> i!==idx))

  const checkout = () => {
    const lines = items.map(x => `- ${x.name} x${x.qty} = Rp ${x.qty*5000}`)
    const msg = [
      "Halo Sayur5, saya mau order:",
      ...lines,
      "",
      `Subtotal: Rp ${subtotal}`,
      `Ongkir: Rp ${area.fee}`,
      `Total: Rp ${total}`,
      "",
      "Nama: ",
      "Alamat: ",
      "Catatan: "
    ].join("\n")
    const url = `https://wa.me/${WHATSAPP_NUMBER_LINK}?text=${encodeURIComponent(msg)}`
    window.open(url, '_blank')
  }

  if (!open) return null
  return (
    <div className="fixed inset-0 z-[60] bg-black/40" onClick={onClose}>
      <div className="absolute right-0 top-0 h-full w-full sm:w-[420px] bg-white shadow-xl p-4 flex flex-col" onClick={e=>e.stopPropagation()}>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-semibold">Keranjang</h3>
          <button onClick={onClose} className="px-3 py-1.5 rounded-lg border">Tutup</button>
        </div>

        <div className="flex-1 overflow-auto">
          {items.length===0 && <p className="text-sm text-slate-500">Keranjang kosong.</p>}
          {items.map((x,idx)=>(
            <div key={idx} className="border rounded-xl p-3 mb-2">
              <div className="font-medium">{x.name}</div>
              <div className="text-sm text-slate-500">Rp 5.000</div>
              <div className="mt-2 flex items-center gap-2">
                <button onClick={()=>dec(idx)} className="px-2 py-1 rounded border">-</button>
                <span className="w-8 text-center">{x.qty}</span>
                <button onClick={()=>inc(idx)} className="px-2 py-1 rounded border">+</button>
                <button onClick={()=>del(idx)} className="ml-auto px-2 py-1 rounded border text-red-600">Hapus</button>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-2">
          <label className="text-sm text-slate-600">Area Pengantaran</label>
          <select className="mt-1 w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-2 focus:ring-emerald-500"
            onChange={e=>setArea(areas[e.target.selectedIndex])}>
            {DELIVERY_AREAS.map((a,i)=>(
              <option key={i} value={a.name}>{a.name} (Rp {a.fee})</option>
            ))}
          </select>

          <div className="mt-3 text-sm">
            <div className="flex justify-between"><span>Subtotal</span><span>Rp {subtotal}</span></div>
            <div className="flex justify-between"><span>Ongkir</span><span>Rp {area.fee}</span></div>
            <div className="flex justify-between font-semibold"><span>Total</span><span>Rp {total}</span></div>
          </div>

          <button onClick={checkout} disabled={items.length===0}
            className="mt-3 w-full px-4 py-3 rounded-xl bg-emerald-600 disabled:bg-emerald-300 text-white font-semibold hover:bg-emerald-700">
            Checkout via WhatsApp
          </button>
        </div>
      </div>
    </div>
  )
}
