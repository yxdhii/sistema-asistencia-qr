
import { useEffect, useState } from 'react'
import { Client } from '@stomp/stompjs'

import {
  api,
  intentar,
  URL_API,
  useDatos,
  type Evento,
  type Resumen,
  type Rol,
} from '../api'

import {
  Users,
  UserCheck,
  Clock3,
  UserX,
  CalendarDays,
  RefreshCw,
  Download,
  Printer,
  Search,
  ClipboardList,
  CheckCircle2,
} from 'lucide-react'

import '../styles/dashboard.css'

// ============================================
// ESTADOS DE ASISTENCIA
// ============================================

const estados: Record<string, [string, string]> = {
  ASISTIO: ['Asistió', 'good'],
  TARDANZA: ['Tardanza', 'warn'],
  FALTA: ['Falta', 'bad'],
  PENDIENTE: ['Pendiente', 'pending'],
}

const Estado = ({ e }: { e: string }) => {
  const [texto, estilo] = estados[e] ?? ['Sin registro', 'pending']

  return (
    <span className={`attendance-status ${estilo}`}>
      {texto}
    </span>
  )
}

const hora = (h: string | null) =>
  h
    ? new Date(h).toLocaleTimeString('es-PE', {
        hour: '2-digit',
        minute: '2-digit',
      })
    : '—'

// ============================================
// SESIÓN Y DATOS DEL EVENTO
// ============================================

function useSesionEvento() {
  const eventos = useDatos<Evento[]>('/eventos', [])

  const [elegido, setElegido] = useState<number>()

  const lista = [...eventos.datos].sort((a, b) =>
    (b.fecha + b.horaInicio).localeCompare(a.fecha + a.horaInicio)
  )

  const evento = lista.find(e => e.id === elegido) ?? lista[0]

  const {
    datos,
    error,
    recargar,
  } = useDatos<Resumen[]>(
    evento ? `/eventos/${evento.id}/resumen` : null,
    []
  )

  useEffect(() => {
    const c = new Client({
      brokerURL: URL_API.replace(/^http/, 'ws') + '/ws',
    })

    c.onConnect = () => {
      c.subscribe('/topic/asistencias', () => recargar())
      recargar()
    }

    c.activate()

    return () => {
      void c.deactivate()
    }
  }, [recargar])

  const filas = [...datos]
    .sort((a, b) => a.salon - b.salon)
    .flatMap(s =>
      s.catecumenos.map(c => ({
        ...c,
        salon: s.salon,
      }))
    )

  const n = (estado: string) =>
    filas.filter(f => f.estado === estado).length

  const puntuales = n('ASISTIO')
  const tardanzas = n('TARDANZA')
  const faltas = n('FALTA') + n('PENDIENTE')
  const total = filas.length

  const porcentaje = total
    ? Math.round((puntuales / total) * 100)
    : 0

  const cabecera = evento && (
    <>
      {/* SELECTOR DE EVENTO */}

      <div className="dashboard-event">

        <div className="dashboard-event-icon">
          <CalendarDays size={23} />
        </div>

        <div className="dashboard-event-info">

          <label htmlFor="evento-dashboard">
            EVENTO SELECCIONADO
          </label>

          <select
            id="evento-dashboard"
            className="dashboard-event-select"
            value={evento.id}
            onChange={e => setElegido(Number(e.target.value))}
          >
            {lista.map(e => (
              <option key={e.id} value={e.id}>
                {e.nombre} · {e.fecha} · {e.horaInicio}–{e.horaFin}
              </option>
            ))}
          </select>

        </div>

      </div>

      {/* ESTADÍSTICAS */}

      <div className="attendance-stats">

        <div className="attendance-stat">

          <div className="attendance-stat-top">
            <div className="attendance-stat-icon teal">
              <UserCheck size={21} />
            </div>
          </div>

          <strong>{puntuales}</strong>
          <span>Asistencias puntuales</span>

        </div>

        <div className="attendance-stat">

          <div className="attendance-stat-top">
            <div className="attendance-stat-icon orange">
              <Clock3 size={21} />
            </div>
          </div>

          <strong>{tardanzas}</strong>
          <span>Tardanzas</span>

        </div>

        <div className="attendance-stat">

          <div className="attendance-stat-top">
            <div className="attendance-stat-icon red">
              <UserX size={21} />
            </div>
          </div>

          <strong>{faltas}</strong>
          <span>Faltas y pendientes</span>

        </div>

        <div className="attendance-stat">

          <div className="attendance-stat-top">
            <div className="attendance-stat-icon blue">
              <Users size={21} />
            </div>
          </div>

          <strong>{total}</strong>
          <span>Catecúmenos inscritos</span>

        </div>

      </div>

      {/* PROGRESO GENERAL */}

      <div className="dashboard-card dashboard-overview">

        <div className="dashboard-card-heading">
          <h3>Resumen de asistencia</h3>

          <strong className="dashboard-percentage">
            {porcentaje}%
          </strong>
        </div>

        <div className="attendance-progress-label">
          <span>Asistencias puntuales</span>
          <span>{puntuales} de {total}</span>
        </div>

        <div className="attendance-progress-track">
          <div
            className="attendance-progress-fill"
            style={{ width: `${porcentaje}%` }}
          />
        </div>

      </div>

    </>
  )

  return {
    evento,
    datos,
    filas,
    cabecera,
    recargar,
    error: eventos.error || error,
  }
}

// ============================================
// PANEL PRINCIPAL
// ============================================

export function Panel({ rol }: { rol: Rol }) {
  const {
    evento,
    datos,
    filas,
    cabecera,
    recargar,
    error,
  } = useSesionEvento()

  const corrige = rol === 'ADMIN' || rol === 'CATEQUISTA'

  const marcar = (id: number, estado: string) => {
    if (!evento) return

    intentar(async () => {
      await api(
        `/eventos/${evento.id}/asistencias/${id}`,
        'PUT',
        { estado }
      )

      recargar()
    })
  }

  return (
    <div className="dashboard">

      {/* ENCABEZADO */}

      <div className="attendance-page-heading">

        <div>
          <span className="dashboard-eyebrow">
            GESTIÓN DE CATEQUESIS
          </span>

          <h1>Panel de asistencia</h1>

          <p>
            Supervisa y consulta las asistencias de catequesis.
          </p>
        </div>

        <button
          type="button"
          className="dashboard-button outline"
          onClick={recargar}
        >
          <RefreshCw size={16} />
          Actualizar
        </button>

      </div>

      {error && (
        <div className="dashboard-error">
          {error}
        </div>
      )}

      {!evento ? (

        <div className="dashboard-card dashboard-empty">
          <CalendarDays size={30} />
          <p>Aún no hay eventos programados.</p>
        </div>

      ) : (

        <>
          {cabecera}

          <div className="attendance-content-grid">

            {/* ASISTENCIA POR SALÓN */}

            <section className="dashboard-card">

              <div className="dashboard-card-heading">
                <h3>Asistencia por salón</h3>
                <Users size={19} color="#0097a7" />
              </div>

              <div className="salon-list">

                {[...datos]
                  .sort((a, b) => a.salon - b.salon)
                  .map(s => {

                    const inscritos = s.catecumenos.length

                    const asistieron = s.catecumenos.filter(
                      c => c.estado === 'ASISTIO'
                    ).length

                    const porcentajeSalon = inscritos
                      ? Math.round((asistieron / inscritos) * 100)
                      : 0

                    return (
                      <div
                        key={s.salonId}
                        className="salon-attendance-item"
                      >

                        <div className="salon-attendance-header">

                          <strong>
                            Salón {s.salon}
                          </strong>

                          <span
                            className={`attendance-status ${
                              !inscritos
                                ? 'pending'
                                : s.faltan
                                  ? 'warn'
                                  : 'good'
                            }`}
                          >
                            {!inscritos
                              ? 'Sin inscritos'
                              : s.faltan
                                ? `${s.faltan} pendientes`
                                : 'Completo'}
                          </span>

                        </div>

                        <div className="attendance-progress-label">
                          <span>
                            {asistieron} de {inscritos} asistentes
                          </span>

                          <span>{porcentajeSalon}%</span>
                        </div>

                        <div className="attendance-progress-track">
                          <div
                            className="attendance-progress-fill"
                            style={{
                              width: `${porcentajeSalon}%`,
                            }}
                          />
                        </div>

                      </div>
                    )
                  })}

                {!datos.length && (
                  <div className="dashboard-empty">
                    No hay salones registrados para este evento.
                  </div>
                )}

              </div>

            </section>

            {/* DETALLE DE CATECÚMENOS */}

            <section className="dashboard-card">

              <div className="dashboard-card-heading">

                <h3>Detalle de catecúmenos</h3>

                <ClipboardList size={19} color="#0097a7" />

              </div>

              <div className="dashboard-table-wrap">

                <table className="attendance-table">

                  <thead>
                    <tr>
                      <th>Salón</th>
                      <th>Catecúmeno</th>
                      <th>Estado</th>
                      <th>Hora</th>

                      {corrige && (
                        <th>Corregir</th>
                      )}
                    </tr>
                  </thead>

                  <tbody>

                    {filas.map(f => (

                      <tr key={f.usuarioId}>

                        <td>{f.salon}</td>

                        <td className="attendance-person">
                          {f.nombre}
                        </td>

                        <td>
                          <Estado e={f.estado} />
                        </td>

                        <td className="attendance-time">
                          {hora(f.hora)}
                        </td>

                        {corrige && (

                          <td>

                            <select
                              className="attendance-action-select"
                              defaultValue=""
                              onChange={e => {
                                if (e.target.value) {
                                  marcar(
                                    f.usuarioId,
                                    e.target.value
                                  )
                                  e.target.value = ''
                                }
                              }}
                            >

                              <option value="" disabled>
                                Elegir
                              </option>

                              <option value="ASISTIO">
                                Asistió
                              </option>

                              <option value="TARDANZA">
                                Tardanza
                              </option>

                              <option value="FALTA">
                                Falta
                              </option>

                            </select>

                          </td>

                        )}

                      </tr>

                    ))}

                    {!filas.length && (
                      <tr>
                        <td
                          colSpan={corrige ? 5 : 4}
                          className="dashboard-empty"
                        >
                          No hay catecúmenos registrados.
                        </td>
                      </tr>
                    )}

                  </tbody>

                </table>

              </div>

            </section>

          </div>

        </>

      )}

    </div>
  )
}

// ============================================
// CONTROL DE ASISTENCIAS
// ============================================

export function Asistencias() {
  const {
    evento,
    filas,
    cabecera,
    error,
  } = useSesionEvento()

  const [q, setQ] = useState('')
  const [salon, setSalon] = useState('')
  const [estado, setEstado] = useState('')

  const vistas = filas.filter(f =>
    f.nombre.toLowerCase().includes(q.toLowerCase()) &&
    (!salon || f.salon === Number(salon)) &&
    (!estado || f.estado === estado)
  )

  // ==========================================
  // EXPORTAR CSV
  // ==========================================

  const exportar = () => {

    const celda = (v: unknown) =>
      `"${String(v)
        .replace(/^[=+\-@]/, "'$&")
        .replace(/"/g, '""')}"`

    const csv = [
      ['Salón', 'Catecúmeno', 'Estado', 'Hora'],
      ...vistas.map(f => [
        f.salon,
        f.nombre,
        estados[f.estado]?.[0] ?? 'Sin registro',
        hora(f.hora),
      ]),
    ]
      .map(r => r.map(celda).join(';'))
      .join('\r\n')

    const a = document.createElement('a')

    const url = URL.createObjectURL(
      new Blob(['\ufeff' + csv], {
        type: 'text/csv;charset=utf-8;',
      })
    )

    a.href = url
    a.download = `asistencias-${evento?.fecha ?? 'evento'}.csv`

    a.click()

    URL.revokeObjectURL(url)
  }

  return (
    <div className="dashboard">

      {/* ENCABEZADO */}

      <div className="attendance-page-heading">

        <div>

          <span className="dashboard-eyebrow">
            GESTIÓN DE CATEQUESIS
          </span>

          <h1>Control de asistencias</h1>

          <p>
            Consulta los registros por sesión, salón y catecúmeno.
          </p>

        </div>

        <div className="dashboard-export-actions">

          <button
            type="button"
            className="dashboard-button orange"
            onClick={exportar}
          >
            <Download size={16} />
            Exportar CSV
          </button>

          <button
            type="button"
            className="dashboard-button outline"
            onClick={() => window.print()}
          >
            <Printer size={16} />
            Imprimir
          </button>

        </div>

      </div>

      {error && (
        <div className="dashboard-error">
          {error}
        </div>
      )}

      {!evento ? (

        <div className="dashboard-card dashboard-empty">
          Aún no hay eventos programados.
        </div>

      ) : (

        <>
          {cabecera}

          {/* TABLA DE ASISTENCIAS */}

          <section className="dashboard-card">

            <div className="dashboard-card-heading">

              <div>
                <h3>Registro de asistencias</h3>

                <span className="dashboard-table-description">
                  {vistas.length} registros encontrados
                </span>
              </div>

              <ClipboardList size={21} color="#0097a7" />

            </div>

            {/* FILTROS */}

            <div className="attendance-filters">

              <div>

                <label htmlFor="buscar-catecumeno">
                  Buscar catecúmeno
                </label>

                <input
                  id="buscar-catecumeno"
                  value={q}
                  onChange={e => setQ(e.target.value)}
                  placeholder="Nombre o apellido"
                />

              </div>

              <div>

                <label htmlFor="filtrar-salon">
                  Salón
                </label>

                <select
                  id="filtrar-salon"
                  value={salon}
                  onChange={e => setSalon(e.target.value)}
                >

                  <option value="">
                    Todos los salones
                  </option>

                  {[...new Set(filas.map(f => f.salon))]
                    .sort((a, b) => a - b)
                    .map(s => (
                      <option key={s} value={s}>
                        Salón {s}
                      </option>
                    ))}

                </select>

              </div>

              <div>

                <label htmlFor="filtrar-estado">
                  Estado
                </label>

                <select
                  id="filtrar-estado"
                  value={estado}
                  onChange={e => setEstado(e.target.value)}
                >

                  <option value="">
                    Todos los estados
                  </option>

                  {Object.entries(estados).map(([k, [t]]) => (
                    <option key={k} value={k}>
                      {t}
                    </option>
                  ))}

                </select>

              </div>

            </div>

            {/* RESULTADOS */}

            <div className="dashboard-table-wrap">

              <table className="attendance-table">

                <thead>
                  <tr>
                    <th>Salón</th>
                    <th>Catecúmeno</th>
                    <th>Estado</th>
                    <th>Hora</th>
                  </tr>
                </thead>

                <tbody>

                  {vistas.map(f => (

                    <tr key={f.usuarioId}>

                      <td>{f.salon}</td>

                      <td className="attendance-person">
                        {f.nombre}
                      </td>

                      <td>
                        <Estado e={f.estado} />
                      </td>

                      <td className="attendance-time">
                        {hora(f.hora)}
                      </td>

                    </tr>

                  ))}

                  {!vistas.length && (
                    <tr>
                      <td colSpan={4}>
                        <div className="attendance-no-results">
                          No se encontraron registros con esos filtros.
                        </div>
                      </td>
                    </tr>
                  )}

                </tbody>

              </table>

            </div>

          </section>

        </>

      )}

    </div>
  )
}
