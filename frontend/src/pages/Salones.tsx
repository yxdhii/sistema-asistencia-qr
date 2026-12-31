
import { useState, type FormEvent } from 'react'
import {
  School,
  Users,
  UserRound,
  Search,
  Plus,
  Pencil,
  Trash2,
  X,
  Save,
  ArrowRight,
  GraduationCap,
  Building2
} from 'lucide-react'
import { api, intentar, useDatos, type Persona, type Salon } from '../api'
import '../styles/salones.css'

export default function Salones({ abrir }: { abrir: (id: number) => void }) {
  const salones = useDatos<Salon[]>('/salones', [])
  const personas = useDatos<Persona[]>('/usuarios', [])

  const [q, setQ] = useState('')
  const [modal, setModal] = useState(false)
  const [edit, setEdit] = useState<Salon | null>(null)
  const [numero, setNumero] = useState('')
  const [capacidad, setCapacidad] = useState('')

  const lista = [...salones.datos].sort((a, b) => a.numero - b.numero)
  const siguiente = Math.max(0, ...lista.map(s => s.numero)) + 1

  const de = (id: number, rol: string) =>
    personas.datos.filter(
      p => p.rol === rol && p.salones.some(a => a.salonId === id)
    )

  const inscritos = personas.datos.filter(p => p.rol === 'CATECUMENO')
  const catequistas = personas.datos.filter(p => p.rol === 'CATEQUISTA')

  const filtrados = lista.filter(s =>
    `salón ${s.numero} comunidad ${s.numero}`.includes(q.toLowerCase())
  )

  const abrirNuevo = () => {
    setEdit(null)
    setNumero(String(siguiente))
    setCapacidad('')
    setModal(true)
  }

  const abrirEditar = (salon: Salon) => {
    setEdit(salon)
    setNumero(String(salon.numero))
    setCapacidad(salon.capacidad ? String(salon.capacidad) : '')
    setModal(true)
  }

  const cerrarModal = () => {
    setModal(false)
    setEdit(null)
    setNumero('')
    setCapacidad('')
  }

  const guardar = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    const body = {
      numero: Number(numero),
      capacidad: capacidad ? Number(capacidad) : null
    }

    intentar(async () => {
      if (edit) {
        await api(`/salones/${edit.id}`, 'PUT', body)
      } else {
        await api('/salones', 'POST', body)
      }

      cerrarModal()
      salones.recargar()
    })
  }

  const eliminar = (salon: Salon) => {
    const confirmar = confirm(
      `¿Estás segura de eliminar el Salón ${salon.numero}? Esta acción no se puede deshacer.`
    )

    if (!confirmar) return

    intentar(async () => {
      await api(`/salones/${salon.id}`, 'DELETE')
      salones.recargar()
    })
  }

  return (
    <div className="salones-page">

      {/* ENCABEZADO */}
      <div className="salones-header">
        <div>
          <span className="salones-eyebrow">ADMINISTRACIÓN</span>
          <h1>Gestión de salones</h1>
          <p>Organiza las comunidades y administra sus integrantes.</p>
        </div>

        <button className="salones-add-btn" onClick={abrirNuevo}>
          <Plus size={18} />
          Nuevo salón
        </button>
      </div>

      {/* ESTADÍSTICAS */}
      <div className="salones-stats">

        <div className="salones-stat">
          <div className="salones-stat-top">
            <div className="salones-stat-icon blue">
              <School size={21} />
            </div>
          </div>
          <span>Salones registrados</span>
          <strong>{lista.length}</strong>
          <small>Comunidades creadas</small>
        </div>

        <div className="salones-stat">
          <div className="salones-stat-top">
            <div className="salones-stat-icon orange">
              <GraduationCap size={21} />
            </div>
          </div>
          <span>Catecúmenos inscritos</span>
          <strong>{inscritos.length}</strong>
          <small>Participantes registrados</small>
        </div>

        <div className="salones-stat">
          <div className="salones-stat-top">
            <div className="salones-stat-icon teal">
              <UserRound size={21} />
            </div>
          </div>
          <span>Catequistas registrados</span>
          <strong>{catequistas.length}</strong>
          <small>Personal catequético</small>
        </div>

        <div className="salones-stat">
          <div className="salones-stat-top">
            <div className="salones-stat-icon green">
              <Building2 size={21} />
            </div>
          </div>
          <span>Salones con inscritos</span>
          <strong>
            {lista.filter(s => de(s.id, 'CATECUMENO').length > 0).length}
          </strong>
          <small>Comunidades activas</small>
        </div>

      </div>

      {/* LISTADO */}
      <section className="salones-list-section">

        <div className="salones-list-heading">
          <div>
            <h2>Salones registrados</h2>
            <p>Administra y consulta las comunidades parroquiales.</p>
          </div>

          <div className="salones-search">
            <Search size={18} />
            <input
              placeholder="Buscar salón..."
              value={q}
              onChange={e => setQ(e.target.value)}
            />
          </div>
        </div>

        {salones.error && (
          <p className="salones-error">{salones.error}</p>
        )}

        {personas.error && (
          <p className="salones-error">{personas.error}</p>
        )}

        <div className="salones-grid">

          {filtrados.map(s => {
            const k = de(s.id, 'CATECUMENO')
            const c = de(s.id, 'CATEQUISTA')

            return (
              <article key={s.id} className="salones-card">

                <div className="salones-card-top">
                  <div className="salones-card-icon">
                    <School size={23} />
                  </div>

                  <span className={`salones-status ${k.length ? 'active' : 'pending'}`}>
                    {k.length ? 'Con inscritos' : 'Sin inscritos'}
                  </span>
                </div>

                <h3>Salón {s.numero}</h3>
                <p className="salones-community">
                  Comunidad {s.numero}
                </p>

                <div className="salones-metrics">
                  <div>
                    <strong>{k.length}</strong>
                    <span>Catecúmenos</span>
                  </div>

                  <div>
                    <strong>{c.length}</strong>
                    <span>Catequistas</span>
                  </div>
                </div>

                <div className="salones-capacity">
                  <span>Capacidad referencial</span>
                  <strong>{s.capacidad ?? 'No especificada'}</strong>
                </div>

                <div className="salones-teachers">
                  <span>Catequistas asignados</span>
                  <p>
                    {c.map(p => `${p.nombres} ${p.apellidos}`).join(', ') ||
                      'Pendiente de asignación'}
                  </p>
                </div>

                <button
                  className="salones-enter-btn"
                  onClick={() => abrir(s.id)}
                >
                  Entrar al salón
                  <ArrowRight size={17} />
                </button>

                <div className="salones-card-actions">
                  <button
                    type="button"
                    className="salones-edit-btn"
                    onClick={() => abrirEditar(s)}
                  >
                    <Pencil size={15} />
                    Editar
                  </button>

                  <button
                    type="button"
                    className="salones-delete-btn"
                    onClick={() => eliminar(s)}
                  >
                    <Trash2 size={15} />
                    Eliminar
                  </button>
                </div>

              </article>
            )
          })}

        </div>

        {filtrados.length === 0 && (
          <div className="salones-empty">
            <School size={35} />
            <h3>No se encontraron salones</h3>
            <p>Prueba con otro término o registra un nuevo salón.</p>
          </div>
        )}

      </section>

      {/* MODAL CREAR / EDITAR */}
      {modal && (
        <div className="salones-modal-overlay" onClick={cerrarModal}>
          <div
            className="salones-modal"
            onClick={e => e.stopPropagation()}
          >

            <div className="salones-modal-header">
              <div className="salones-modal-heading">
                <div className="salones-modal-icon">
                  {edit ? <Pencil size={21} /> : <Plus size={21} />}
                </div>

                <div>
                  <h2>{edit ? 'Editar salón' : 'Registrar salón'}</h2>
                  <p>
                    {edit
                      ? 'Actualiza la información de la comunidad.'
                      : 'Completa los datos para crear una comunidad.'}
                  </p>
                </div>
              </div>

              <button
                type="button"
                className="salones-close-btn"
                onClick={cerrarModal}
                aria-label="Cerrar"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={guardar}>

              <div className="salones-modal-body">

                <label>
                  Número de salón
                  <input
                    type="number"
                    min={1}
                    value={numero}
                    onChange={e => setNumero(e.target.value)}
                    placeholder="Ej. 1"
                    required
                  />
                </label>

                <label>
                  Nombre de comunidad
                  <input
                    value={numero ? `Comunidad ${numero}` : ''}
                    readOnly
                  />
                </label>

                <label>
                  Capacidad referencial
                  <input
                    type="number"
                    min={1}
                    value={capacidad}
                    onChange={e => setCapacidad(e.target.value)}
                    placeholder="Ej. 35"
                  />
                  <small>Indica la cantidad aproximada de participantes que puede recibir.</small>
                </label>

              </div>

              <div className="salones-modal-footer">
                <button
                  type="button"
                  className="salones-cancel-btn"
                  onClick={cerrarModal}
                >
                  Cancelar
                </button>

                <button type="submit" className="salones-save-btn">
                  <Save size={17} />
                  {edit ? 'Guardar cambios' : 'Registrar salón'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  )
}
