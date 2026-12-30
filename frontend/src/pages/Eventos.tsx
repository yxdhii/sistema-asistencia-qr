import { useState, type FormEvent } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import { QrCode, Trash2 } from 'lucide-react'
import { api, intentar, useDatos, type Evento } from '../api'

export default function Eventos({ admin }: { admin: boolean }) {
  const { datos, error, recargar } = useDatos<Evento[]>('/eventos', [])
  const [ver, setVer] = useState<Evento>()
  const crear = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = e.currentTarget, d = Object.fromEntries(new FormData(f))
    intentar(async () => { await api('/eventos', 'POST', d); f.reset(); recargar() })
  }
  const borrar = (ev: Evento) => confirm(`¿Eliminar ${ev.nombre}? Se borrarán sus asistencias.`) && intentar(async () => { await api(`/eventos/${ev.id}`, 'DELETE'); setVer(undefined); recargar() })
  return (
    <>
      {admin && <form onSubmit={crear} className="card grid gap-3 sm:grid-cols-4">
        <label className="sm:col-span-4">Nombre<input name="nombre" className="inp" required /></label>
        <label>Fecha<input name="fecha" type="date" className="inp" required /></label>
        <label>Inicio<input name="horaInicio" type="time" className="inp" required /></label>
        <label>Final<input name="horaFin" type="time" className="inp" required /></label>
        <button className="btn self-end">Crear evento</button>
      </form>}
      {error && <p className="text-fuego">{error}</p>}
      {ver?.qrToken && <div className="card grid justify-items-center gap-3"><h3 className="font-bold">{ver.nombre}</h3><QRCodeSVG value={ver.qrToken} size={260} marginSize={2} /><button className="btn2" onClick={() => setVer(undefined)}>Cerrar</button></div>}
      {datos.map(ev => (
        <div key={ev.id} className="card flex flex-wrap items-center gap-2">
          <div className="flex-1"><b>{ev.nombre}</b><p className="text-sm text-stone-500">{ev.fecha} · {ev.horaInicio} a {ev.horaFin}</p></div>
          <button className="btn2" onClick={() => setVer(ev)}><QrCode size={16} />Ver QR</button>
          {admin && <button className="btn2" onClick={() => borrar(ev)}><Trash2 size={16} />Eliminar</button>}
        </div>))}
    </>
  )
}
