
import { useMemo, useState, type FormEvent } from 'react'
import {
  Users,
  UserPlus,
  Search,
  Pencil,
  Trash2,
  KeyRound,
  Copy,
  X,
  GraduationCap,
  School,
  ShieldCheck,
  UserRound,
  Save,
  Filter
} from 'lucide-react'

import {
  api,
  intentar,
  useDatos,
  type Persona,
  type Salon
} from '../api'

import '../styles/catequistas.css'

const acceso = (p: { nombres: string; apellidos: string; dni: string }) =>
  `Parroquia San Juan Bautista
${p.nombres} ${p.apellidos}
Usuario: ${p.dni}
Contraseña inicial: ${p.apellidos.trim()[0].toUpperCase()}${p.dni}`

const copiar = (texto: string) =>
  navigator.clipboard.writeText(texto).then(
    () => alert('Información copiada correctamente'),
    () => prompt('Copia la información:', texto)
  )

const nombreRol = (rol: string) => {
  if (rol === 'ADMIN') return 'Administrador'
  if (rol === 'COORDINADOR') return 'Coordinador'
  return 'Catequista'
}

export default function Catequistas() {
  const personas = useDatos<Persona[]>('/usuarios', [])
  const salones = useDatos<Salon[]>('/salones', [])

  const [edit, setEdit] = useState<Persona>()
  const [modal, setModal] = useState(false)
  const [busqueda, setBusqueda] = useState('')
  const [filtroRol, setFiltroRol] = useState('TODOS')
  const [version, setVersion] = useState(0)

  const lista = useMemo(() => {
    return personas.datos.filter(p => {
      const esPersonal = p.rol !== 'CATECUMENO'
      const coincideTexto =
        `${p.nombres} ${p.apellidos} ${p.dni}`
          .toLowerCase()
          .includes(busqueda.toLowerCase())

      const coincideRol = filtroRol === 'TODOS' || p.rol === filtroRol

      return esPersonal && coincideTexto && coincideRol
    })
  }, [personas.datos, busqueda, filtroRol])

  const catequistas = personas.datos.filter(p => p.rol === 'CATEQUISTA')
  const coordinadores = personas.datos.filter(p => p.rol === 'COORDINADOR')
  const administradores = personas.datos.filter(p => p.rol === 'ADMIN')

  const abrirNuevo = () => {
    setEdit(undefined)
    setModal(true)
  }

  const abrirEditar = (p: Persona) => {
    setEdit(p)
    setModal(true)
  }

  const cerrarModal = () => {
    setModal(false)
    setEdit(undefined)
    setVersion(v => v + 1)
  }

  const guardar = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    const form = new FormData(e.currentTarget)
    const d = Object.fromEntries(form) as Record<string, string>

    const body = {
      rol: d.rol,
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

    intentar(async () => {
      await api(
        edit ? `/usuarios/${edit.id}` : '/usuarios',
        edit ? 'PUT' : 'POST',
        body
      )

      if (!edit) await copiar(acceso(body))

      cerrarModal()
      personas.recargar()
    })
  }

  const borrar = (p: Persona) => {
    if (!confirm(`¿Estás seguro de eliminar a ${p.nombres} ${p.apellidos}?`)) return

    intentar(async () => {
      await api(`/usuarios/${p.id}`, 'DELETE')
      personas.recargar()
    })
  }

  const restablecer = (p: Persona) => {
    if (!confirm(`¿Restablecer la contraseña de ${p.nombres}?`)) return

    intentar(async () => {
      await api(`/usuarios/${p.id}/restablecer`, 'POST')
      await copiar(acceso(p))
    })
  }

  return (
    <div className="catequistas-page">

      {/* ENCABEZADO */}
      <section className="cat-header">
        <div>
          <span className="cat-eyebrow">GESTIÓN PARROQUIAL</span>
          <h1>Gestión de catequistas</h1>
          <p>Administra el personal encargado de acompañar la formación parroquial.</p>
        </div>

        <button className="cat-primary-btn" onClick={abrirNuevo}>
          <UserPlus size={19} />
          Nuevo personal
        </button>
      </section>

      {/* ESTADÍSTICAS */}
      <section className="cat-stats">

        <article className="cat-stat-card">
          <div className="cat-stat-icon blue">
            <Users size={22} />
          </div>
          <div>
            <span>Total de personal</span>
            <strong>{catequistas.length + coordinadores.length + administradores.length}</strong>
          </div>
        </article>

        <article className="cat-stat-card">
          <div className="cat-stat-icon orange">
            <GraduationCap size={22} />
          </div>
          <div>
            <span>Catequistas</span>
            <strong>{catequistas.length}</strong>
          </div>
        </article>

        <article className="cat-stat-card">
          <div className="cat-stat-icon teal">
            <ShieldCheck size={22} />
          </div>
          <div>
            <span>Coordinadores</span>
            <strong>{coordinadores.length}</strong>
          </div>
        </article>

        <article className="cat-stat-card">
          <div className="cat-stat-icon purple">
            <UserRound size={22} />
          </div>
          <div>
            <span>Administradores</span>
            <strong>{administradores.length}</strong>
          </div>
        </article>

      </section>

      {/* LISTADO */}
      <section className="cat-list-section">

        <div className="cat-list-heading">
          <div>
            <h2>Personal registrado</h2>
            <p>Consulta y administra las cuentas del personal parroquial.</p>
          </div>

          <span className="cat-total-badge">
            {lista.length} registros
          </span>
        </div>

        {/* FILTROS */}
        <div className="cat-filters">

          <div className="cat-search">
            <Search size={19} />
            <input
              type="text"
              placeholder="Buscar por nombre o DNI..."
              value={busqueda}
              onChange={e => setBusqueda(e.target.value)}
            />
          </div>

          <div className="cat-filter-select">
            <Filter size={17} />
            <select
              value={filtroRol}
              onChange={e => setFiltroRol(e.target.value)}
            >
              <option value="TODOS">Todos los roles</option>
              <option value="CATEQUISTA">Catequistas</option>
              <option value="COORDINADOR">Coordinadores</option>
              <option value="ADMIN">Administradores</option>
            </select>
          </div>

        </div>

        {personas.error && (
          <p className="cat-error">{personas.error}</p>
        )}

        {/* TABLA */}
        <div className="cat-table-container">
          <table className="cat-table">
            <thead>
              <tr>
                <th>Personal</th>
                <th>DNI</th>
                <th>Edad</th>
                <th>Rol</th>
                <th>Salones asignados</th>
                <th>Acciones</th>
              </tr>
            </thead>

            <tbody>
              {lista.map(p => (
                <tr key={p.id}>
                  <td>
                    <div className="cat-person-cell">
                      <div className="cat-avatar">
                        {p.nombres.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <strong>{p.apellidos}, {p.nombres}</strong>
                        <small>Personal parroquial</small>
                      </div>
                    </div>
                  </td>

                  <td>{p.dni}</td>

                  <td>{p.edad || '—'} años</td>

                  <td>
                    <span className={`cat-role ${p.rol.toLowerCase()}`}>
                      {nombreRol(p.rol)}
                    </span>
                  </td>

                  <td>
                    <div className="cat-salons">
                      {p.salones.length
                        ? p.salones.map(a => {
                            const salon = salones.datos.find(s => s.id === a.salonId)
                            return salon ? (
                              <span key={a.salonId}>Salón {salon.numero}</span>
                            ) : null
                          })
                        : <small>Sin asignación</small>}
                    </div>
                  </td>

                  <td>
                    <div className="cat-actions">

                      <button
                        title="Copiar usuario"
                        aria-label="Copiar usuario"
                        onClick={() => copiar(`Usuario: ${p.dni}\n(La contraseña es la inicial o la que la persona eligió)`)}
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
                        title="Editar personal"
                        aria-label="Editar personal"
                        onClick={() => abrirEditar(p)}
                      >
                        <Pencil size={17} />
                      </button>

                      <button
                        className="danger"
                        title="Eliminar personal"
                        aria-label="Eliminar personal"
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
                    <div className="cat-empty">
                      <Users size={35} />
                      <strong>No se encontraron registros</strong>
                      <span>Prueba con otro nombre, DNI o filtro.</span>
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
        <div className="cat-modal-overlay" onClick={cerrarModal}>
          <section
            className="cat-modal"
            onClick={e => e.stopPropagation()}
          >

            <div className="cat-modal-header">
              <div>
                <span className="cat-eyebrow">GESTIÓN DE PERSONAL</span>
                <h2>{edit ? 'Editar personal' : 'Registrar personal'}</h2>
                <p>Completa los datos para gestionar la cuenta.</p>
              </div>

              <button className="cat-close-btn" onClick={cerrarModal}>
                <X size={21} />
              </button>
            </div>

            <form
              key={edit?.id ?? 'nuevo-' + version}
              onSubmit={guardar}
              className="cat-form"
            >

              <div className="cat-form-grid">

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
                  <select name="sexo" defaultValue={edit?.sexo ?? 'F'}>
                    <option value="F">Femenino</option>
                    <option value="M">Masculino</option>
                  </select>
                </label>

                <label>
                  Rol del personal
                  <select name="rol" defaultValue={edit?.rol ?? 'CATEQUISTA'}>
                    <option value="CATEQUISTA">Catequista</option>
                    <option value="COORDINADOR">Coordinador</option>
                    <option value="ADMIN">Administrador</option>
                  </select>
                </label>

              </div>

              <div className="cat-salon-section">
                <div className="cat-salon-heading">
                  <School size={19} />
                  <div>
                    <strong>Asignación de salones</strong>
                    <small>Selecciona los salones correspondientes.</small>
                  </div>
                </div>

                {salones.datos.length === 0 ? (
                  <p className="cat-no-salons">No hay salones registrados.</p>
                ) : (
                  <div className="cat-salon-options">
                    {salones.datos.map(s => {
                      const asignacion = edit?.salones.find(a => a.salonId === s.id)

                      return (
                        <div className="cat-salon-option" key={s.id}>
                          <label className="cat-checkbox">
                            <input
                              type="checkbox"
                              name="salon"
                              value={s.id}
                              defaultChecked={!!asignacion}
                            />
                            <span>Salón {s.numero}</span>
                          </label>

                          <select
                            name={'tipo' + s.id}
                            defaultValue={asignacion?.tipo ?? 'AUXILIAR'}
                          >
                            <option value="PRINCIPAL">Principal</option>
                            <option value="AUXILIAR">Auxiliar</option>
                          </select>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>

              <div className="cat-form-footer">
                <button
                  type="button"
                  className="cat-cancel-btn"
                  onClick={cerrarModal}
                >
                  Cancelar
                </button>

                <button type="submit" className="cat-primary-btn">
                  <Save size={18} />
                  {edit ? 'Guardar cambios' : 'Registrar personal'}
                </button>
              </div>

            </form>
          </section>
        </div>
      )}

    </div>
  )
}
