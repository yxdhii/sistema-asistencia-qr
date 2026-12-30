import { useState, type FormEvent } from 'react'
import { Copy, KeyRound, Pencil, Trash2 } from 'lucide-react'
import { api, intentar, useDatos, type Persona, type Salon } from '../api'
const acceso = (p: { nombres: string; apellidos: string; dni: string }) => `Parroquia San Juan Bautista\n${p.nombres} ${p.apellidos}\nUsuario: ${p.dni}\nContraseña inicial: ${p.apellidos.trim()[0].toUpperCase()}${p.dni}`
const copiar = (t: string) => navigator.clipboard.writeText(t).then(() => alert('Copiado:\n\n' + t), () => prompt('Copia el texto', t))

export function Personas({ catecumenos, filtro, verTodos }: { catecumenos: boolean; filtro?: number; verTodos?: () => void }) {
  const personas = useDatos<Persona[]>('/usuarios', [])
  const salones = useDatos<Salon[]>('/salones', [])
  const [edit, setEdit] = useState<Persona>()
  const [version, setVersion] = useState(0)
  const lista = personas.datos.filter(p => (p.rol === 'CATECUMENO') === catecumenos && (!filtro || p.salones.some(a => a.salonId === filtro)))
  const limpiar = () => { setEdit(undefined); setVersion(v => v + 1) }
  const guardar = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = new FormData(e.currentTarget), d = Object.fromEntries(form) as Record<string, string>
    const body = {
      rol: catecumenos ? 'CATECUMENO' : d.rol, nombres: d.nombres, apellidos: d.apellidos, dni: d.dni, fechaNacimiento: d.fechaNacimiento, sexo: d.sexo,
      salones: form.getAll('salon').map(id => ({ salonId: Number(id), tipo: d['tipo' + id] })),
    }
    if (catecumenos && body.salones.length !== 1) return alert('Elige un salón')
    intentar(async () => {
      await api(edit ? `/usuarios/${edit.id}` : '/usuarios', edit ? 'PUT' : 'POST', body)
      if (!edit) await copiar(acceso(body))
      limpiar(); personas.recargar()
    })
  }
  const borrar = (p: Persona) => confirm(`¿Eliminar a ${p.nombres}?`) && intentar(async () => { await api(`/usuarios/${p.id}`, 'DELETE'); limpiar(); personas.recargar() })
  const restablecer = (p: Persona) => confirm(`¿Restablecer la clave de ${p.nombres}?`) && intentar(async () => { await api(`/usuarios/${p.id}/restablecer`, 'POST'); await copiar(acceso(p)) })
  return (
    <>
      <form key={edit?.id ?? 'n' + version} onSubmit={guardar} className="card grid gap-3 sm:grid-cols-2">
        <h2 className="text-lg font-bold sm:col-span-2">{edit ? 'Editar' : 'Registrar'} {catecumenos ? 'catecúmeno' : 'personal'}</h2>
        <label>Nombres<input name="nombres" className="inp" defaultValue={edit?.nombres} required /></label>
        <label>Apellidos<input name="apellidos" className="inp" defaultValue={edit?.apellidos} required /></label>
        <label>DNI<input name="dni" className="inp" defaultValue={edit?.dni} pattern="\d{8}" required /></label>
        <label>Fecha de nacimiento<input name="fechaNacimiento" type="date" className="inp" defaultValue={edit?.fechaNacimiento ?? ''} required /></label>
        <label>Sexo<select name="sexo" className="inp" defaultValue={edit?.sexo ?? 'F'}><option>F</option><option>M</option></select></label>
        {!catecumenos && <label>Rol<select name="rol" className="inp" defaultValue={edit?.rol ?? 'CATEQUISTA'}><option value="CATEQUISTA">Catequista</option><option value="COORDINADOR">Párroco / Coordinador</option><option value="ADMIN">Administrador</option></select></label>}
        <fieldset className="flex flex-wrap gap-3 sm:col-span-2"><legend>{catecumenos ? 'Salón (uno)' : 'Salones del catequista'}</legend>
          {salones.datos.map(s => { const a = edit?.salones.find(x => x.salonId === s.id); return (
            <span key={s.id} className="flex items-center gap-1">
              <label className="k"><input type={catecumenos ? 'radio' : 'checkbox'} name="salon" value={s.id} defaultChecked={!!a} /> Salón {s.numero}</label>
              {!catecumenos && <select name={'tipo' + s.id} className="btn2" defaultValue={a?.tipo ?? 'AUXILIAR'}><option value="PRINCIPAL">Principal</option><option value="AUXILIAR">Auxiliar</option></select>}
            </span>) })}
        </fieldset>
        <div className="flex gap-2 sm:col-span-2"><button className="btn">Guardar</button>{edit && <button type="button" className="btn2" onClick={limpiar}>Cancelar</button>}</div>
      </form>
      {personas.error && <p className="text-fuego">{personas.error}</p>}
      {filtro && <button className="btn2" onClick={verTodos}>Ver todos los salones</button>}
      {lista.map(p => (
        <div key={p.id} className="card flex flex-wrap items-center gap-2">
          <div className="flex-1"><b>{p.apellidos}, {p.nombres}</b><p className="text-sm text-stone-500">DNI {p.dni} · {p.edad || '—'} años · {p.salones.map(a => 'Salón ' + salones.datos.find(s => s.id === a.salonId)?.numero).join(', ') || p.rol}</p></div>
          <button className="btn2" onClick={() => copiar(`Usuario: ${p.dni}\n(La contraseña es la inicial o la que la persona eligió)`)}><Copy size={16} />Usuario</button>
          <button className="btn2" onClick={() => restablecer(p)}><KeyRound size={16} />Restablecer y copiar</button>
          <button className="btn2" aria-label="Editar" onClick={() => { setEdit(p); scrollTo(0, 0) }}><Pencil size={16} /></button>
          <button className="btn2" aria-label="Eliminar" onClick={() => borrar(p)}><Trash2 size={16} /></button>
        </div>))}
    </>
  )
}

export function Salones({ abrir }: { abrir: (id: number) => void }) {
  const salones = useDatos<Salon[]>('/salones', [])
  const personas = useDatos<Persona[]>('/usuarios', [])
  const [q, setQ] = useState('')
  const lista = [...salones.datos].sort((a, b) => a.numero - b.numero)
  const siguiente = Math.max(0, ...lista.map(s => s.numero)) + 1
  const de = (id: number, rol: string) => personas.datos.filter(p => p.rol === rol && p.salones.some(a => a.salonId === id))
  const inscritos = personas.datos.filter(p => p.rol === 'CATECUMENO')
  const crear = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = e.currentTarget, cap = Number(new FormData(f).get('capacidad')) || null
    intentar(async () => { await api('/salones', 'POST', { numero: siguiente, capacidad: cap }); f.reset(); salones.recargar() })
  }
  return (
    <>
      <h1>Gestión de salones</h1><p className="page-subtitle">Organiza las comunidades y consulta sus integrantes.</p>
      <div className="stat-grid">
        {([['Salones registrados', lista.length], ['Catecúmenos inscritos', inscritos.length], ['Catequistas registrados', personas.datos.filter(p => p.rol === 'CATEQUISTA').length], ['Salones con inscritos', lista.filter(s => de(s.id, 'CATECUMENO').length).length]] as const).map(([t, v]) => (
          <div key={t} className="stat-card"><div className="big">{v}</div><div className="stat-label">{t}</div></div>))}
      </div>
      <form onSubmit={crear} className="card"><h3>Registrar un salón</h3>
        <div className="g"><label>Número de salón<input value={siguiente} readOnly /></label><label>Comunidad<input value={'Comunidad ' + siguiente} readOnly /></label><label>Capacidad referencial<input name="capacidad" type="number" min={1} placeholder="Ej. 35" /></label></div>
        <button>+ Registrar salón</button></form>
      <section className="card"><div className="section-heading"><h3>Salones registrados</h3><input style={{ maxWidth: 260 }} placeholder="Buscar salón..." value={q} onChange={e => setQ(e.target.value)} /></div>
        <div className="g">{lista.filter(s => `salón ${s.numero} comunidad ${s.numero}`.includes(q.toLowerCase())).map(s => { const k = de(s.id, 'CATECUMENO'), c = de(s.id, 'CATEQUISTA'); return (
          <article key={s.id} className="salon-card">
            <span className={`pill ${k.length ? 'good' : 'warn'}`}>{k.length ? 'Con inscritos' : 'Sin inscritos'}</span>
            <h3>Salón {s.numero}</h3><p className="m">Comunidad {s.numero}</p>
            <div className="salon-metrics"><div><b>{k.length}</b>Catecúmenos</div><div><b>{c.length}</b>Catequistas</div></div>
            <p className="m">{c.map(p => p.nombres + ' ' + p.apellidos).join(', ') || 'Pendiente de asignación'}</p>
            <button onClick={() => abrir(s.id)}>Entrar al salón →</button>
          </article>) })}</div>
      </section>
    </>
  )
}
