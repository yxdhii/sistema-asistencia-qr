import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Html5Qrcode } from 'html5-qrcode'
import { Camera } from 'lucide-react'
import { api, intentar, type Sesion } from '../api'
const campos = (e: FormEvent<HTMLFormElement>) => { e.preventDefault(); return Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string> }

export function Login({ alEntrar }: { alEntrar: (s: Sesion) => void }) {
  const entrar = (e: FormEvent<HTMLFormElement>) => {
    const d = campos(e)
    intentar(async () => { const s = await api<Sesion>('/auth/login', 'POST', d); sessionStorage.setItem('sesion', JSON.stringify(s)); alEntrar(s) })
  }
  return (
    <div className="grid min-h-screen place-items-center bg-noche p-4">
      <form onSubmit={entrar} className="login">
        <img src="/paloma.png" alt="" className="mx-auto" />
        <h1 className="text-xl font-bold">Parroquia San Juan Bautista</h1>
        <input name="dni" className="inp" placeholder="DNI" inputMode="numeric" required />
        <input name="password" type="password" className="inp" placeholder="Contraseña" required />
        <button className="btn w-full">Ingresar</button>
      </form>
    </div>
  )
}

export function Clave({ obligatorio, alCambiar }: { obligatorio: boolean; alCambiar: () => void }) {
  const guardar = (e: FormEvent<HTMLFormElement>) => {
    const f = e.currentTarget, d = campos(e)
    if (d.nueva !== d.repetir) return alert('Las contraseñas no coinciden')
    intentar(async () => { await api('/auth/cambiar-clave', 'POST', { actual: d.actual, nueva: d.nueva }); f.reset(); alert('Contraseña actualizada'); alCambiar() })
  }
  return (
    <form onSubmit={guardar} className="card max-w-sm space-y-3">
      <h2 className="text-lg font-bold">Cambiar contraseña</h2>
      {obligatorio && <p className="text-sm text-fuego">Cambia tu contraseña inicial para continuar.</p>}
      <input name="actual" type="password" className="inp" placeholder="Actual" required />
      <input name="nueva" type="password" className="inp" placeholder="Nueva (mínimo 8)" minLength={8} required />
      <input name="repetir" type="password" className="inp" placeholder="Repetir nueva" required />
      <button className="btn">Guardar</button>
    </form>
  )
}

export function Escanear() {
  const lector = useRef<Html5Qrcode | null>(null)
  const [activo, setActivo] = useState(false)
  const [mensaje, setMensaje] = useState('')
  const parar = async () => { const l = lector.current; lector.current = null; if (l?.isScanning) await l.stop(); setActivo(false) }
  useEffect(() => () => { void parar() }, [])
  const iniciar = async () => {
    setMensaje(''); setActivo(true)
    const l = new Html5Qrcode('lector'); lector.current = l
    let leido = false
    try {
      await l.start({ facingMode: 'environment' }, { fps: 10, qrbox: 220 }, async qrToken => {
        if (leido) return
        leido = true; await parar()
        try { const r = await api<{ estado: string }>('/asistencias/escanear', 'POST', { qrToken }); setMensaje(r.estado === 'TARDANZA' ? 'Registrado con tardanza' : '¡Asistencia registrada!') }
        catch (e) { setMensaje((e as Error).message) }
      }, undefined)
    } catch { setActivo(false); setMensaje('No se pudo abrir la cámara. Revisa el permiso.') }
  }
  return (
    <div className="card mx-auto max-w-sm space-y-3 text-center">
      <h2 className="text-lg font-bold">Escanea el QR del evento</h2>
      <div id="lector" />
      {activo ? <button className="btn2" onClick={parar}>Cancelar</button> : <button className="btn" onClick={iniciar}><Camera size={18} />Abrir cámara</button>}
      {mensaje && <p className="font-medium">{mensaje}</p>}
    </div>
  )
}
