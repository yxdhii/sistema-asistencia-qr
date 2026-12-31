
import { useState, type FormEvent } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import {
  CalendarDays,
  Clock3,
  QrCode,
  Trash2,
  Plus,
  X,
  CalendarCheck,
  Sparkles,
  ScanLine,
  Pencil,
  Save
} from 'lucide-react'
import { api, intentar, useDatos, type Evento } from '../api'
import '../styles/events.css'

export default function Eventos({ admin }: { admin: boolean }) {
  const { datos, error, recargar } = useDatos<Evento[]>('/eventos', [])

  const [ver, setVer] = useState<Evento>()
  const [mostrarFormulario, setMostrarFormulario] = useState(false)
  const [editando, setEditando] = useState<Evento>()

  const abrirNuevo = () => {
    setEditando(undefined)
    setMostrarFormulario(true)
  }

  const abrirEdicion = (ev: Evento) => {
    setEditando(ev)
    setMostrarFormulario(true)
  }

  const cerrarFormulario = () => {
    setMostrarFormulario(false)
    setEditando(undefined)
  }

  const guardar = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    const f = e.currentTarget
    const d = Object.fromEntries(new FormData(f))

    intentar(async () => {
      if (editando) {
        await api(`/eventos/${editando.id}`, 'PUT', d)
      } else {
        await api('/eventos', 'POST', d)
      }

      f.reset()
      cerrarFormulario()
      recargar()
    })
  }

  const borrar = (ev: Evento) =>
    confirm(`¿Eliminar ${ev.nombre}? Se borrarán sus asistencias.`) &&
    intentar(async () => {
      await api(`/eventos/${ev.id}`, 'DELETE')

      if (ver?.id === ev.id) setVer(undefined)
      if (editando?.id === ev.id) cerrarFormulario()

      recargar()
    })

  const fecha = (valor: string) => {
    if (!valor) return 'Fecha no disponible'

    return new Date(`${valor.slice(0, 10)}T12:00:00`).toLocaleDateString(
      'es-PE',
      {
        day: '2-digit',
        month: 'long',
        year: 'numeric'
      }
    )
  }

  const fechaInput = (valor: string) => {
    if (!valor) return ''
    return valor.slice(0, 10)
  }

  const horaInput = (valor: string) => {
    if (!valor) return ''
    return valor.slice(0, 5)
  }

  return (
    <div className="events-page">

      {/* ENCABEZADO */}
      <div className="events-heading">
        <div>
          <span className="events-eyebrow">
            <Sparkles size={14} /> GESTIÓN PARROQUIAL
          </span>
          <h1>Eventos</h1>
          <p>
            Organiza las actividades y controla la asistencia mediante códigos QR.
          </p>
        </div>

        {admin && (
          <button
            type="button"
            className="events-primary-button"
            onClick={mostrarFormulario ? cerrarFormulario : abrirNuevo}
          >
            <Plus size={18} />
            Nuevo evento
          </button>
        )}
      </div>

      {/* INDICADORES */}
      <div className="events-stats">
        <div className="events-stat-card">
          <div className="events-stat-icon blue">
            <CalendarDays size={21} />
          </div>
          <div>
            <span>Total de eventos</span>
            <strong>{datos.length}</strong>
          </div>
        </div>

        <div className="events-stat-card">
          <div className="events-stat-icon teal">
            <QrCode size={21} />
          </div>
          <div>
            <span>Eventos con QR</span>
            <strong>{datos.filter(ev => ev.qrToken).length}</strong>
          </div>
        </div>
      </div>

      
{/* MODAL CREAR / EDITAR EVENTO */}
{mostrarFormulario && admin && (
  <div
    className="events-form-overlay"
    onClick={cerrarFormulario}
  >
    <form
      key={editando?.id ?? 'nuevo'}
      onSubmit={guardar}
      className="events-form events-form-modal"
      onClick={e => e.stopPropagation()}
    >
      <div className="events-form-heading">
        <div className="events-form-title">
          <div className="events-form-icon">
            {editando ? <Pencil size={20} /> : <CalendarCheck size={20} />}
          </div>

          <div>
            <h2>
              {editando ? 'Editar evento' : 'Registrar nuevo evento'}
            </h2>
            <p>
              {editando
                ? 'Modifica los datos de la actividad parroquial.'
                : 'Completa los datos de la actividad parroquial.'}
            </p>
          </div>
        </div>

        <button
          type="button"
          className="events-close-button"
          onClick={cerrarFormulario}
          aria-label="Cerrar formulario"
        >
          <X size={19} />
        </button>
      </div>

      <div className="events-form-grid">
        <label className="events-field events-field-full">
          Nombre del evento
          <input
            name="nombre"
            defaultValue={editando?.nombre ?? ''}
            placeholder="Ej. Catequesis dominical"
            required
          />
        </label>

        <label className="events-field">
          Fecha
          <input
            name="fecha"
            type="date"
            defaultValue={fechaInput(editando?.fecha ?? '')}
            required
          />
        </label>

        <label className="events-field">
          Hora de inicio
          <input
            name="horaInicio"
            type="time"
            defaultValue={horaInput(editando?.horaInicio ?? '')}
            required
          />
        </label>

        <label className="events-field">
          Hora de finalización
          <input
            name="horaFin"
            type="time"
            defaultValue={horaInput(editando?.horaFin ?? '')}
            required
          />
        </label>
      </div>

      <div className="events-form-actions">
        <button
          type="button"
          className="events-secondary-button"
          onClick={cerrarFormulario}
        >
          Cancelar
        </button>

        <button type="submit" className="events-primary-button">
          {editando ? <Save size={17} /> : <Plus size={17} />}
          {editando ? 'Guardar cambios' : 'Crear evento'}
        </button>
      </div>
    </form>
  </div>
)}

      {/* ERROR */}
      {error && <div className="events-error">{error}</div>}

      {/* LISTADO */}
      <div className="events-list-heading">
        <div>
          <h2>Eventos registrados</h2>
          <p>Consulta y administra las actividades programadas.</p>
        </div>

        <span className="events-count">{datos.length} eventos</span>
      </div>

      {datos.length === 0 ? (
        <div className="events-empty">
          <div className="events-empty-icon">
            <CalendarDays size={30} />
          </div>
          <h3>Aún no hay eventos registrados</h3>
          <p>
            Cuando registres una actividad, aparecerá en esta sección.
          </p>
        </div>
      ) : (
        <div className="events-grid">
          {datos.map(ev => (
            <article className="events-card" key={ev.id}>
              <div className="events-card-top">
                <div className="events-card-icon">
                  <CalendarDays size={22} />
                </div>

                <span className="events-card-label">
                  <span />
                  Evento registrado
                </span>
              </div>

              <div className="events-card-content">
                <h3>{ev.nombre}</h3>

                <div className="events-detail">
                  <CalendarDays size={16} />
                  <span>{fecha(ev.fecha)}</span>
                </div>

                <div className="events-detail">
                  <Clock3 size={16} />
                  <span>{ev.horaInicio} – {ev.horaFin}</span>
                </div>
              </div>

              <div className="events-card-footer">
                <button
                  type="button"
                  className="events-qr-button"
                  onClick={() => setVer(ev)}
                >
                  <QrCode size={17} />
                  Ver código QR
                </button>

                {admin && (
                  <div className="events-card-actions">
                    <button
                      type="button"
                      className="events-edit-button"
                      onClick={() => abrirEdicion(ev)}
                      title="Editar evento"
                      aria-label={`Editar ${ev.nombre}`}
                    >
                      <Pencil size={17} />
                    </button>

                    <button
                      type="button"
                      className="events-delete-button"
                      onClick={() => borrar(ev)}
                      title="Eliminar evento"
                      aria-label={`Eliminar ${ev.nombre}`}
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      {/* MODAL QR */}
      {ver && (
        <div
          className="events-modal-overlay"
          onClick={() => setVer(undefined)}
        >
          <div
            className="events-qr-modal"
            onClick={e => e.stopPropagation()}
          >
            <button
              type="button"
              className="events-modal-close"
              onClick={() => setVer(undefined)}
              aria-label="Cerrar"
            >
              <X size={20} />
            </button>

            <div className="events-modal-icon">
              <ScanLine size={25} />
            </div>

            <span className="events-modal-eyebrow">
              CONTROL DE ASISTENCIA
            </span>

            <h2>{ver.nombre}</h2>
            <p>Escanea este código QR para registrar la asistencia.</p>

            {ver.qrToken ? (
              <div className="events-qr-container">
                <QRCodeSVG
                  value={ver.qrToken}
                  size={240}
                  marginSize={2}
                  level="H"
                />
              </div>
            ) : (
              <div className="events-no-qr">
                El código QR todavía no está disponible para este evento.
              </div>
            )}

            <div className="events-modal-date">
              <CalendarDays size={16} />
              {fecha(ver.fecha)}
            </div>

            <button
              type="button"
              className="events-modal-button"
              onClick={() => setVer(undefined)}
            >
              Cerrar
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
