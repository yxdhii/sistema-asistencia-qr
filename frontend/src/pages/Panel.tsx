import { useEffect, useState } from 'react'
import { Client } from '@stomp/stompjs'
import { api, intentar, URL_API, useDatos, type Evento, type Resumen, type Rol } from '../api'
const estados: Record<string, [string, string]> = { ASISTIO: ['Asistió', 'good'], TARDANZA: ['Tardanza', 'warn'], FALTA: ['Falta', 'bad'], PENDIENTE: ['Pendiente', 'warn'] }
const Estado = ({ e }: { e: string }) => <span className={`pill ${estados[e][1]}`}>{estados[e][0]}</span>
const hora = (h: string | null) => h ? new Date(h).toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' }) : '—'

function useSesionEvento() {
  const eventos = useDatos<Evento[]>('/eventos', [])
  const [elegido, setElegido] = useState<number>()
  const lista = [...eventos.datos].sort((a, b) => (b.fecha + b.horaInicio).localeCompare(a.fecha + a.horaInicio))
  const evento = lista.find(e => e.id === elegido) ?? lista[0]
  const { datos, error, recargar } = useDatos<Resumen[]>(evento ? `/eventos/${evento.id}/resumen` : null, [])
  useEffect(() => {
    const c = new Client({ brokerURL: URL_API.replace(/^http/, 'ws') + '/ws' })
    c.onConnect = () => { c.subscribe('/topic/asistencias', () => recargar()); recargar() }
    c.activate()
    return () => { void c.deactivate() }
  }, [recargar])
  const filas = [...datos].sort((a, b) => a.salon - b.salon).flatMap(s => s.catecumenos.map(c => ({ ...c, salon: s.salon })))
  const n = (e: string) => filas.filter(f => f.estado === e).length
  const cabecera = evento && (
    <>
      <div className="event-select"><b>Evento</b><select value={evento.id} onChange={e => setElegido(Number(e.target.value))}>
        {lista.map(e => <option key={e.id} value={e.id}>{e.nombre} · {e.fecha} · {e.horaInicio}–{e.horaFin}</option>)}</select></div>
      <div className="stat-grid">
        {([['Asistencias puntuales', n('ASISTIO'), '#0097a7'], ['Tardanzas', n('TARDANZA'), '#ffc400'], ['Faltas / sin registro', n('FALTA') + n('PENDIENTE'), '#d94c54'], ['Inscritos', filas.length, '#005477']] as const).map(([t, v, color]) => (
          <div key={t} className="stat-card" style={{ '--accent': color } as React.CSSProperties}><div className="big">{v}</div><div className="stat-label">{t}</div></div>))}
      </div>
    </>)
  return { evento, datos, filas, cabecera, recargar, error: eventos.error || error }
}

export function Panel({ rol }: { rol: Rol }) {
  const { evento, datos, filas, cabecera, recargar, error } = useSesionEvento()
  const corrige = rol === 'ADMIN' || rol === 'CATEQUISTA'
  const marcar = (id: number, estado: string) => intentar(async () => { await api(`/eventos/${evento!.id}/asistencias/${id}`, 'PUT', { estado }); recargar() })
  return (
    <>
      <h1>Panel de asistencia</h1><p className="page-subtitle">Supervisa las asistencias de catequesis.</p>
      {error && <p className="text-fuego">{error}</p>}
      {!evento ? <div className="card">Aún no hay eventos programados.</div> : <>{cabecera}
        <div className="panel-grid">
          <section className="card"><h3>Asistencia por salón</h3>
            {[...datos].sort((a, b) => a.salon - b.salon).map(s => (
              <div key={s.salonId} className="section-heading"><b>Salón {s.salon}</b><span className={`pill ${s.faltan || !s.catecumenos.length ? 'warn' : 'good'}`}>{!s.catecumenos.length ? 'Sin inscritos' : s.faltan ? `${s.faltan} faltan` : 'Completo'}</span></div>))}
          </section>
          <section className="card"><h3>Detalle de catecúmenos</h3><div className="w"><table>
            <thead><tr><th>Salón</th><th>Catecúmeno</th><th>Estado</th><th>Hora</th>{corrige && <th>Corregir</th>}</tr></thead>
            <tbody>{filas.map(f => <tr key={f.usuarioId}><td>{f.salon}</td><td>{f.nombre}</td><td><Estado e={f.estado} /></td><td>{hora(f.hora)}</td>
              {corrige && <td><select className="btn2" value="" onChange={e => marcar(f.usuarioId, e.target.value)}><option value="" disabled>Elegir</option><option value="ASISTIO">Asistió</option><option value="TARDANZA">Tardanza</option><option value="FALTA">Falta</option></select></td>}</tr>)}</tbody>
          </table></div></section>
        </div></>}
    </>
  )
}

export function Asistencias() {
  const { evento, filas, cabecera, error } = useSesionEvento()
  const [q, setQ] = useState(''); const [salon, setSalon] = useState(''); const [estado, setEstado] = useState('')
  const vistas = filas.filter(f => f.nombre.toLowerCase().includes(q.toLowerCase()) && (!salon || f.salon === Number(salon)) && (!estado || f.estado === estado))
  const exportar = () => {
    const celda = (v: unknown) => `"${String(v).replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`
    const csv = [['Salón', 'Catecúmeno', 'Estado', 'Hora'], ...vistas.map(f => [f.salon, f.nombre, estados[f.estado][0], hora(f.hora)])].map(r => r.map(celda).join(';')).join('\r\n')
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv' })); a.download = `asistencias-${evento?.fecha}.csv`; a.click(); URL.revokeObjectURL(a.href)
  }
  return (
    <>
      <h1>Control de asistencias</h1><p className="page-subtitle">Consulta los registros por sesión, salón y catecúmeno.</p>
      {error && <p className="text-fuego">{error}</p>}
      {cabecera}
      <div className="card">
        <div className="g">
          <label>Buscar<input value={q} onChange={e => setQ(e.target.value)} placeholder="Nombre o apellido" /></label>
          <label>Salón<select value={salon} onChange={e => setSalon(e.target.value)}><option value="">Todos</option>{[...new Set(filas.map(f => f.salon))].map(s => <option key={s}>{s}</option>)}</select></label>
          <label>Estado<select value={estado} onChange={e => setEstado(e.target.value)}><option value="">Todos</option>{Object.entries(estados).map(([k, [t]]) => <option key={k} value={k}>{t}</option>)}</select></label>
        </div>
        <p><button onClick={exportar}>Exportar Excel (CSV)</button> <button className="s" onClick={() => print()}>Imprimir / PDF</button></p>
        <div className="w"><table><thead><tr><th>Salón</th><th>Catecúmeno</th><th>Estado</th><th>Hora</th></tr></thead>
          <tbody>{vistas.map(f => <tr key={f.usuarioId}><td>{f.salon}</td><td>{f.nombre}</td><td><Estado e={f.estado} /></td><td>{hora(f.hora)}</td></tr>)}</tbody></table></div>
      </div>
    </>
  )
}
