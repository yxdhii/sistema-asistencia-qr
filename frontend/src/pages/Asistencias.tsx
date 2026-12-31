
import { useEffect, useState } from 'react'
import { Client } from '@stomp/stompjs'
import {
  URL_API,
  useDatos,
  type Evento,
  type Resumen,
} from '../api'

import {
  Download,
  Printer,
  ClipboardList,
  CalendarDays,
  Search,
  Users,
} from 'lucide-react'

import '../styles/asistencias.css'

// ========================================
// ESTADOS DE ASISTENCIA
// ========================================

const estados: Record<string, [string, string]> = {
  ASISTIO: ['Asistió', 'good'],
  TARDANZA: ['Tardanza', 'warn'],
  FALTA: ['Falta', 'bad'],
  PENDIENTE: ['Pendiente', 'pending'],
}

// Etiqueta visual del estado
const Estado = ({ e }: { e: string }) => {
  const [texto, estilo] = estados[e] ?? ['Sin registro', 'pending']

  return (
    <span className={`att-status ${estilo}`}>
      {texto}
    </span>
  )
}

// Formato de hora
const hora = (h: string | null) =>
  h
    ? new Date(h).toLocaleTimeString('es-PE', {
        hour: '2-digit',
        minute: '2-digit',
      })
    : '—'

// ========================================
// SESIÓN Y DATOS DEL EVENTO
// ========================================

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

  return {
    evento,
    lista,
    filas,
    error: eventos.error || error,
    recargar,
    elegido,
    setElegido,
  }
}

// ========================================
// MÓDULO DE ASISTENCIAS
// ========================================

export default function Asistencias() {
  const {
    evento,
    lista,
    filas,
    error,
    setElegido,
  } = useSesionEvento()

  const [q, setQ] = useState('')
  const [salon, setSalon] = useState('')
  const [estado, setEstado] = useState('')

  // FILTRAR REGISTROS
  const vistas = filas.filter(f =>
    f.nombre.toLowerCase().includes(q.toLowerCase()) &&
    (!salon || f.salon === Number(salon)) &&
    (!estado || f.estado === estado)
  )

  // ESTADÍSTICAS
  const total = filas.length
  const puntuales = filas.filter(f => f.estado === 'ASISTIO').length
  const tardanzas = filas.filter(f => f.estado === 'TARDANZA').length
  const faltas = filas.filter(f => f.estado === 'FALTA').length
  const pendientes = filas.filter(f => f.estado === 'PENDIENTE').length

  // EXPORTAR CSV
  const exportar = () => {
    if (!evento) return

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

    const blob = new Blob(['\ufeff' + csv], {
      type: 'text/csv;charset=utf-8;',
    })

    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')

    a.href = url
    a.download = `asistencias-${evento.fecha}.csv`
    a.click()

    URL.revokeObjectURL(url)
  }

  return (
    <div className="asistencias-page">

      {/* ENCABEZADO */}
      <div className="att-heading">
  <div>
    <span className="att-eyebrow">
      GESTIÓN DE CATEQUESIS
    </span>

    <h1>Control de asistencias</h1>

    <p>
      Consulta y supervisa los registros de asistencia
      por evento, salón y catecúmeno.
    </p>
  </div>

  <div className="att-heading-actions">
    <button
      type="button"
      className="att-btn att-btn-primary"
      onClick={exportar}
      disabled={!evento}
    >
      <Download size={17} />
      Exportar CSV
    </button>

    <button
      type="button"
      className="att-btn att-btn-secondary"
      onClick={() => window.print()}
    >
      <Printer size={17} />
      Imprimir
    </button>
  </div>
</div>

      {/* ERROR */}
      {error && (
        <div className="att-error">
          {error}
        </div>
      )}

      {!evento ? (
        <section className="att-card att-empty">
          <CalendarDays size={34} />
          <h3>No hay eventos disponibles</h3>
          <p>
            Registra un evento para comenzar a consultar las asistencias.
          </p>
        </section>
      ) : (
        <>
          {/* SELECTOR DE EVENTO */}
          <section className="att-event-card">
            <div className="att-event-icon">
              <CalendarDays size={24} />
            </div>

            <div className="att-event-info">
              <label htmlFor="att-event-select">
                EVENTO SELECCIONADO
              </label>

              <select
                id="att-event-select"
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
          </section>

          {/* ESTADÍSTICAS */}
          <section className="att-stats-grid">

            <article className="att-stat-card">
              <div className="att-stat-icon teal">
                <Users size={21} />
              </div>
              <strong>{total}</strong>
              <span>Total de catecúmenos</span>
            </article>

            <article className="att-stat-card">
              <div className="att-stat-icon green">
                <ClipboardList size={21} />
              </div>
              <strong>{puntuales}</strong>
              <span>Asistencias puntuales</span>
            </article>

            <article className="att-stat-card">
              <div className="att-stat-icon orange">
                <CalendarDays size={21} />
              </div>
              <strong>{tardanzas}</strong>
              <span>Tardanzas</span>
            </article>

            <article className="att-stat-card">
              <div className="att-stat-icon red">
                <Users size={21} />
              </div>
              <strong>{faltas}</strong>
              <span>Faltas</span>
            </article>

            <article className="att-stat-card">
              <div className="att-stat-icon gray">
                <ClipboardList size={21} />
              </div>
              <strong>{pendientes}</strong>
              <span>Pendientes</span>
            </article>

          </section>

          {/* REGISTRO DE ASISTENCIAS */}
          <section className="att-card">

            <div className="att-section-heading">
              <div>
                <h2>Registro de asistencias</h2>
                <p>
                  {vistas.length} registros encontrados
                </p>
              </div>

              <div className="att-heading-icon">
                <ClipboardList size={22} />
              </div>
            </div>

            {/* FILTROS */}
            <div className="att-filters">

              <div className="att-filter-search">
                <label htmlFor="att-search">
                  Buscar catecúmeno
                </label>

                <div className="att-input-icon">
                  <Search size={17} />

                  <input
                    id="att-search"
                    value={q}
                    onChange={e => setQ(e.target.value)}
                    placeholder="Nombre o apellido..."
                  />
                </div>
              </div>

              <div>
                <label htmlFor="att-salon">
                  Salón
                </label>

                <select
                  id="att-salon"
                  value={salon}
                  onChange={e => setSalon(e.target.value)}
                >
                  <option value="">Todos los salones</option>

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
                <label htmlFor="att-estado">
                  Estado de asistencia
                </label>

                <select
                  id="att-estado"
                  value={estado}
                  onChange={e => setEstado(e.target.value)}
                >
                  <option value="">Todos los estados</option>

                  {Object.entries(estados).map(([k, [t]]) => (
                    <option key={k} value={k}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

            </div>

            {/* TABLA */}
            <div className="att-table-wrap">
              <table className="att-table">

                <thead>
                  <tr>
                    <th>Salón</th>
                    <th>Catecúmeno</th>
                    <th>Estado</th>
                    <th>Hora de registro</th>
                  </tr>
                </thead>

                <tbody>
                  {vistas.map(f => (
                    <tr key={f.usuarioId}>
                      <td>
                        <span className="att-salon-tag">
                          Salón {f.salon}
                        </span>
                      </td>

                      <td className="att-person">
                        {f.nombre}
                      </td>

                      <td>
                        <Estado e={f.estado} />
                      </td>

                      <td className="att-time">
                        {hora(f.hora)}
                      </td>
                    </tr>
                  ))}

                  {!vistas.length && (
                    <tr>
                      <td colSpan={4}>
                        <div className="att-no-results">
                          <Search size={25} />
                          <strong>No se encontraron registros</strong>
                          <span>
                            Prueba cambiando los filtros de búsqueda.
                          </span>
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
