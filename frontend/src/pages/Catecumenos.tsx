
import { useState, type FormEvent } from 'react'
import {
  Users,
  UserPlus,
  Search,
  Pencil,
  Trash2,
  KeyRound,
  Copy,
  X,
  School,
  Save,
  Filter,
  UserRound
} from 'lucide-react'

import {
  api,
  intentar,
  useDatos,
  type Persona,
  type Salon
} from '../api'

import '../styles/catecumenos.css'

const acceso = (p: { nombres: string; apellidos: string; dni: string }) =>
  `Parroquia San Juan Bautista
${p.nombres} ${p.apellidos}
Usuario: ${p.dni}
Contraseña inicial: ${p.apellidos.trim()[0].toUpperCase()}${p.dni}`

const copiar = (t: string) =>
  navigator.clipboard.writeText(t).then(
    () => alert('Copiado:\n\n' + t),
    () => prompt('Copia el texto', t)
  )

export default function Catecumenos({
  filtro,
  verTodos
}: {
  filtro?: number
  verTodos?: () => void
}) {
  const personas = useDatos<Persona[]>('/usuarios', [])
  const salones = useDatos<Salon[]>('/salones', [])

  const [edit, setEdit] = useState<Persona>()
  const [modal, setModal] = useState(false)
  const [busqueda, setBusqueda] = useState('')
  const [filtroSalon, setFiltroSalon] = useState(filtro ? String(filtro) : 'TODOS')
  const [version, setVersion] = useState(0)

  const listaCompleta = personas.datos.filter(
    p => p.rol === 'CATECUMENO'
  )

  const lista = listaCompleta.filter(p => {
    const coincideTexto =
      `${p.nombres} ${p.apellidos} ${p.dni}`
        .toLowerCase()
        .includes(busqueda.toLowerCase())

    const coincideSalon =
      filtroSalon === 'TODOS' ||
      p.salones.some(a => a.salonId === Number(filtroSalon))

    const coincideFiltro =
      !filtro || p.salones.some(a => a.salonId === filtro)

     return coincideTexto && coincideSalon
  })

  const abrirNuevo = () => {
    setEdit(undefined)
    setModal(true)
  }

  const abrirEditar = (p: Persona) => {
    setEdit(p)
    setModal(true)
  }

  const limpiar = () => {
    setEdit(undefined)
    setModal(false)
    setVersion(v => v + 1)
  }

  const guardar = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    const form = new FormData(e.currentTarget)
    const d = Object.fromEntries(form) as Record<string, string>

    const body = {
      rol: 'CATECUMENO',
      nombres: d.nombres,
      apellidos: d.apellidos,
      dni: d.dni,
      fechaNacimiento: d.fechaNacimiento,
      sexo: d.sexo,
      salones: form.getAll('salon').map(id => ({
        salonId: Number(id),
        tipo: d['tipo' + id]
      }))
    }

    if (body.salones.length !== 1) {
      return alert('Elige un salón')
    }

    intentar(async () => {
      await api(
        edit ? `/usuarios/${edit.id}` : '/usuarios',
        edit ? 'PUT' : 'POST',
        body
      )

      if (!edit) await copiar(acceso(body))

      limpiar()
      personas.recargar()
    })
  }

  const borrar = (p: Persona) =>
    confirm(`¿Eliminar a ${p.nombres}?`) &&
    intentar(async () => {
      await api(`/usuarios/${p.id}`, 'DELETE')
      limpiar()
      personas.recargar()
    })

  const restablecer = (p: Persona) =>
    confirm(`¿Restablecer la clave de ${p.nombres}?`) &&
    intentar(async () => {
      await api(`/usuarios/${p.id}/restablecer`, 'POST')
      await copiar(acceso(p))
    })

  const salonDe = (p: Persona) =>
    p.salones
      .map(a => salones.datos.find(s => s.id === a.salonId)?.numero)
      .filter(n => n !== undefined)

  const conSalon = listaCompleta.filter(p => p.salones.length > 0).length
  const sinSalon = listaCompleta.length - conSalon

  return (
    <div className="catecumenos-page">

      {/* ENCABEZADO */}
      <section className="cem-header">
        <div>
          <span className="cem-eyebrow">GESTIÓN PARROQUIAL</span>
          <h1>Gestión de catecúmenos</h1>
          <p>Administra la información y asignación de los catecúmenos por salón.</p>
        </div>

        <button className="cem-primary-btn" onClick={abrirNuevo}>
          <UserPlus size={19} />
          Nuevo catecúmeno
        </button>
      </section>

      {/* ESTADÍSTICAS */}
      <section className="cem-stats">

        <article className="cem-stat-card">
          <div className="cem-stat-icon blue">
            <Users size={22} />
          </div>
          <div>
            <span>Total de catecúmenos</span>
            <strong>{listaCompleta.length}</strong>
          </div>
        </article>

        <article className="cem-stat-card">
          <div className="cem-stat-icon orange">
            <School size={22} />
          </div>
          <div>
            <span>Salones registrados</span>
            <strong>{salones.datos.length}</strong>
          </div>
        </article>

        <article className="cem-stat-card">
          <div className="cem-stat-icon teal">
            <UserRound size={22} />
          </div>
          <div>
            <span>Con salón asignado</span>
            <strong>{conSalon}</strong>
          </div>
        </article>

        <article className="cem-stat-card">
          <div className="cem-stat-icon purple">
            <Users size={22} />
          </div>
          <div>
            <span>Sin salón asignado</span>
            <strong>{sinSalon}</strong>
          </div>
        </article>

      </section>

      {/* LISTADO */}
      <section className="cem-list-section">

        <div className="cem-list-heading">
          <div>
            <h2>Catecúmenos registrados</h2>
            <p>Consulta, organiza y administra los registros de los participantes.</p>
          </div>

          <span className="cem-total-badge">
            {lista.length} registros
          </span>
        </div>

        {/* FILTROS */}
        <div className="cem-filters">

          <div className="cem-search">
            <Search size={19} />
            <input
              type="text"
              placeholder="Buscar por nombre o DNI..."
              value={busqueda}
              onChange={e => setBusqueda(e.target.value)}
            />
          </div>

          <div className="cem-filter-select">
            <Filter size={17} />
            <select
              value={filtroSalon}
              onChange={e => setFiltroSalon(e.target.value)}
            >
              <option value="TODOS">Todos los salones</option>
              {salones.datos
                .slice()
                .sort((a, b) => a.numero - b.numero)
                .map(s => (
                  <option key={s.id} value={s.id}>
                    Salón {s.numero}
                  </option>
                ))}
            </select>
          </div>

        </div>

        {filtro && (
          <button
            className="cem-back-btn"
            onClick={verTodos}
          >
            Ver todos los salones
          </button>
        )}

        {personas.error && (
          <p className="cem-error">{personas.error}</p>
        )}

        {/* TABLA */}
        <div className="cem-table-container">
          <table className="cem-table">
            <thead>
              <tr>
                <th>Catecúmeno</th>
                <th>DNI</th>
                <th>Edad</th>
                <th>Sexo</th>
                <th>Salón asignado</th>
                <th>Acciones</th>
              </tr>
            </thead>

            <tbody>
              {lista.map(p => (
                <tr key={p.id}>

                  <td>
                    <div className="cem-person-cell">
                      <div className="cem-avatar">
                        {p.nombres.charAt(0).toUpperCase()}
                      </div>

                      <div>
                        <strong>{p.apellidos}, {p.nombres}</strong>
                        <small>Participante parroquial</small>
                      </div>
                    </div>
                  </td>

                  <td>{p.dni}</td>

                  <td>{p.edad || '—'} años</td>

                  <td>
                    {p.sexo === 'F' ? 'Femenino' : p.sexo === 'M' ? 'Masculino' : '—'}
                  </td>

                  <td>
                    <div className="cem-salons">
                      {salonDe(p).length
                        ? salonDe(p).map(n => (
                            <span key={n}>Salón {n}</span>
                          ))
                        : <small>Sin asignación</small>}
                    </div>
                  </td>

                  <td>
                    <div className="cem-actions">

                      <button
                        title="Copiar usuario"
                        aria-label="Copiar usuario"
                        onClick={() => copiar(
                          `Usuario: ${p.dni}\n(La contraseña es la inicial o la que la persona eligió)`
                        )}
                      >
                        <Copy size={17} />
                      </button>

                      <button
                        title="Restablecer contraseña"
                        aria-label="Restablecer contraseña"
                        onClick={() => restablecer(p)}
                      >
                        <KeyRound size={17} />
                      </button>

                      <button
                        title="Editar catecúmeno"
                        aria-label="Editar catecúmeno"
                        onClick={() => abrirEditar(p)}
                      >
                        <Pencil size={17} />
                      </button>

                      <button
                        className="danger"
                        title="Eliminar catecúmeno"
                        aria-label="Eliminar catecúmeno"
                        onClick={() => borrar(p)}
                      >
                        <Trash2 size={17} />
                      </button>

                    </div>
                  </td>

                </tr>
              ))}

              {lista.length === 0 && (
                <tr>
                  <td colSpan={6}>
                    <div className="cem-empty">
                      <Users size={35} />
                      <strong>No se encontraron catecúmenos</strong>
                      <span>Prueba con otro nombre, DNI o salón.</span>
                    </div>
                  </td>
                </tr>
              )}

            </tbody>
          </table>
        </div>

      </section>

      {/* MODAL REGISTRO / EDICIÓN */}
      {modal && (
        <div
          className="cem-modal-overlay"
          onClick={limpiar}
        >
          <section
            className="cem-modal"
            onClick={e => e.stopPropagation()}
          >

            <div className="cem-modal-header">
              <div>
                <span className="cem-eyebrow">GESTIÓN DE CATECÚMENOS</span>
                <h2>{edit ? 'Editar catecúmeno' : 'Registrar catecúmeno'}</h2>
                <p>Completa los datos personales y selecciona un salón.</p>
              </div>

              <button
                type="button"
                className="cem-close-btn"
                onClick={limpiar}
                aria-label="Cerrar"
              >
                <X size={21} />
              </button>
            </div>

            <form
              key={edit?.id ?? 'nuevo-' + version}
              onSubmit={guardar}
              className="cem-form"
            >

              <div className="cem-form-grid">

                <label>
                  Nombres
                  <input
                    name="nombres"
                    defaultValue={edit?.nombres}
                    placeholder="Ingrese los nombres"
                    required
                  />
                </label>

                <label>
                  Apellidos
                  <input
                    name="apellidos"
                    defaultValue={edit?.apellidos}
                    placeholder="Ingrese los apellidos"
                    required
                  />
                </label>

                <label>
                  DNI
                  <input
                    name="dni"
                    defaultValue={edit?.dni}
                    placeholder="8 dígitos"
                    pattern="\d{8}"
                    maxLength={8}
                    required
                  />
                </label>

                <label>
                  Fecha de nacimiento
                  <input
                    name="fechaNacimiento"
                    type="date"
                    defaultValue={edit?.fechaNacimiento ?? ''}
                    required
                  />
                </label>

                <label>
                  Sexo
                  <select
                    name="sexo"
                    defaultValue={edit?.sexo ?? 'F'}
                  >
                    <option value="F">Femenino</option>
                    <option value="M">Masculino</option>
                  </select>
                </label>

              </div>

              {/* ASIGNACIÓN DE SALÓN */}
              <div className="cem-salon-section">

                <div className="cem-salon-heading">
                  <School size={20} />

                  <div>
                    <strong>Asignación de salón</strong>
                    <small>Selecciona un único salón para el catecúmeno.</small>
                  </div>
                </div>

                {salones.datos.length === 0 ? (
                  <p className="cem-no-salons">
                    No hay salones registrados. Primero debes registrar un salón.
                  </p>
                ) : (
                  <div className="cem-salon-options">

                    {salones.datos
                      .slice()
                      .sort((a, b) => a.numero - b.numero)
                      .map(s => {
                        const asignacion = edit?.salones.find(
                          a => a.salonId === s.id
                        )

                        return (
                          <label
                            className="cem-salon-option"
                            key={s.id}
                          >
                            <input
                              type="radio"
                              name="salon"
                              value={s.id}
                              defaultChecked={!!asignacion}
                              required
                            />

                            <span>
                              <School size={17} />
                              Salón {s.numero}
                            </span>

                            {asignacion && (
                              <small>Actual</small>
                            )}
                          </label>
                        )
                      })}

                  </div>
                )}

              </div>

              <div className="cem-form-footer">

                <button
                  type="button"
                  className="cem-cancel-btn"
                  onClick={limpiar}
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  className="cem-primary-btn"
                  disabled={salones.datos.length === 0}
                >
                  <Save size={18} />
                  {edit ? 'Guardar cambios' : 'Registrar catecúmeno'}
                </button>

              </div>

            </form>

          </section>
        </div>
      )}

    </div>
  )
}
