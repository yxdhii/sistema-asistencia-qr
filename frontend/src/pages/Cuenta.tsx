
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Html5Qrcode } from 'html5-qrcode'

import {
  Camera,
  UserRound,
  LockKeyhole,
  Eye,
  EyeOff,
  LogIn,
  ShieldCheck,
  ArrowLeft,
  KeyRound,
  CalendarDays,
  VenusAndMars,
  Clock3,
} from 'lucide-react'

import { api, intentar, type Sesion } from '../api'
import '../styles/login.css'

// ============================================
// UTILIDAD PARA FORMULARIOS
// ============================================

const campos = (e: FormEvent<HTMLFormElement>) => {
  e.preventDefault()

  return Object.fromEntries(
    new FormData(e.currentTarget)
  ) as Record<string, string>
}

// ============================================
// LOGIN Y RECUPERACIÓN
// ============================================

export function Login({
  alEntrar,
}: {
  alEntrar: (s: Sesion) => void
}) {
  const [mostrarClave, setMostrarClave] = useState(false)

  // Recuperación
  const [recuperar, setRecuperar] = useState(false)
  const [dniRecuperacion, setDniRecuperacion] = useState('')
  const [fechaNacimiento, setFechaNacimiento] = useState('')
  const [sexo, setSexo] = useState('')
  const [enviado, setEnviado] = useState(false)

  // ==========================================
  // INICIAR SESIÓN
  // ==========================================

  const entrar = (e: FormEvent<HTMLFormElement>) => {
    const d = campos(e)

    intentar(async () => {
      const s = await api<Sesion>('/auth/login', 'POST', d)

      sessionStorage.setItem('sesion', JSON.stringify(s))
      alEntrar(s)
    })
  }

  // ==========================================
  // SOLICITAR RECUPERACIÓN
  // ==========================================

  const solicitarRecuperacion = (
    e: FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault()

    intentar(async () => {
      await api('/auth/recuperar-clave', 'POST', {
        dni: dniRecuperacion,
        fechaNacimiento,
        sexo,
      })

      setEnviado(true)
    })
  }

  // ==========================================
  // VOLVER AL LOGIN
  // ==========================================

  const volverLogin = () => {
    setRecuperar(false)
    setEnviado(false)
    setDniRecuperacion('')
    setFechaNacimiento('')
    setSexo('')
  }

  return (
    <main className="login-page">

      <div className="login-layout">

        {/* =====================================
            PANEL IZQUIERDO
        ===================================== */}

        <section className="login-brand">

          <img
            src="/logo.png"
            alt="Parroquia San Juan Bautista"
            className="login-logo"
          />

          <div className="login-brand-content">

            <img
              src="/paloma.png"
              alt="Símbolo institucional"
              className="login-emblem"
            />

            <span className="login-brand-label">
              PARROQUIA SAN JUAN BAUTISTA
            </span>

            <h1 className="login-brand-message">
              Formando en la fe,
              <br />
              construyendo comunidad.
            </h1>

            <p>
              Un espacio para fortalecer nuestra comunidad
              y acompañar el camino de la catequesis.
            </p>

          </div>

          <div className="login-accent" />

        </section>

        {/* =====================================
            PANEL DERECHO
        ===================================== */}

        <section className="login-form-section">

          <div className="login-card">

            {!recuperar ? (

              /* =================================
                 INICIO DE SESIÓN
              ================================= */

              <>

                <div className="login-heading">

                  <span className="login-overline">
                    BIENVENIDO
                  </span>

                  <h2>Acceso al sistema</h2>

                  <p>
                    Sistema de Gestión de Asistencia de Catequesis
                  </p>

                </div>

                <form
                  onSubmit={entrar}
                  className="login-fields"
                >

                  <div className="login-field">

                    <label htmlFor="dni">
                      Número de DNI
                    </label>

                    <div className="login-input-wrap">

                      <UserRound size={19} />

                      <input
                        id="dni"
                        name="dni"
                        type="text"
                        placeholder="Ingresa tu DNI"
                        inputMode="numeric"
                        autoComplete="username"
                        required
                      />

                    </div>

                  </div>

                  <div className="login-field">

                    <label htmlFor="password">
                      Contraseña
                    </label>

                    <div className="login-input-wrap">

                      <LockKeyhole size={19} />

                      <input
                        id="password"
                        name="password"
                        type={mostrarClave ? 'text' : 'password'}
                        placeholder="Ingresa tu contraseña"
                        autoComplete="current-password"
                        required
                      />

                      <button
                        type="button"
                        className="login-eye"
                        onClick={() => setMostrarClave(!mostrarClave)}
                        aria-label={
                          mostrarClave
                            ? 'Ocultar contraseña'
                            : 'Mostrar contraseña'
                        }
                      >
                        {mostrarClave
                          ? <EyeOff size={19} />
                          : <Eye size={19} />
                        }
                      </button>

                    </div>

                  </div>

                  <div className="login-forgot">

                    <button
                      type="button"
                      onClick={() => {
                        setRecuperar(true)
                        setEnviado(false)
                      }}
                    >
                      ¿Olvidaste tu contraseña?
                    </button>

                  </div>

                  <button
                    type="submit"
                    className="login-submit"
                  >
                    <LogIn size={19} />
                    Iniciar sesión
                  </button>

                </form>

                <div className="login-security">

                  <ShieldCheck size={22} />

                  <div>
                    <strong>Acceso autorizado</strong>

                    <p>
                      Ingresa únicamente con tus credenciales
                      institucionales.
                    </p>
                  </div>

                </div>

              </>

            ) : (

              /* =================================
                 RECUPERACIÓN DE CONTRASEÑA
              ================================= */

              <>

                <button
                  type="button"
                  className="login-back"
                  onClick={volverLogin}
                >
                  <ArrowLeft size={18} />
                  Volver al inicio de sesión
                </button>

                <div className="login-recovery-icon">
                  <KeyRound size={27} />
                </div>

                <div className="login-heading">

                  <span className="login-overline">
                    RECUPERACIÓN DE ACCESO
                  </span>

                  <h2>Restablecer contraseña</h2>

                  <p>
                    Completa tus datos personales para solicitar
                    la recuperación de tu cuenta.
                  </p>

                </div>

                {!enviado ? (

                  <form
                    onSubmit={solicitarRecuperacion}
                    className="login-fields"
                  >

                    {/* DNI */}

                    <div className="login-field">

                      <label htmlFor="dni-recuperacion">
                        Número de DNI
                      </label>

                      <div className="login-input-wrap">

                        <UserRound size={19} />

                        <input
                          id="dni-recuperacion"
                          type="text"
                          inputMode="numeric"
                          maxLength={8}
                          pattern="[0-9]{8}"
                          placeholder="Ingresa tu DNI"
                          value={dniRecuperacion}
                          onChange={(e) =>
                            setDniRecuperacion(
                              e.target.value.replace(/\D/g, '').slice(0, 8)
                            )
                          }
                          required
                        />

                      </div>

                    </div>

                    {/* FECHA DE NACIMIENTO */}

                    <div className="login-field">

                      <label htmlFor="fecha-nacimiento">
                        Fecha de nacimiento
                      </label>

                      <div className="login-input-wrap">

                        <CalendarDays size={19} />

                        <input
                          id="fecha-nacimiento"
                          type="date"
                          value={fechaNacimiento}
                          onChange={(e) =>
                            setFechaNacimiento(e.target.value)
                          }
                          max={new Date().toISOString().split('T')[0]}
                          required
                        />

                      </div>

                    </div>

                    {/* SEXO */}

                    <div className="login-field">

                      <label htmlFor="sexo-recuperacion">
                        Sexo
                      </label>

                      <div className="login-input-wrap">

                        <VenusAndMars size={19} />

                        <select
                          id="sexo-recuperacion"
                          value={sexo}
                          onChange={(e) => setSexo(e.target.value)}
                          required
                        >
                          <option value="" disabled>
                            Selecciona una opción
                          </option>

                          <option value="FEMENINO">
                            Femenino
                          </option>

                          <option value="MASCULINO">
                            Masculino
                          </option>

                        </select>

                      </div>

                    </div>

                    {/* INFORMACIÓN */}

                    <div className="login-recovery-info">

                      <ShieldCheck size={20} />

                      <p>
                        Tu solicitud será revisada por el administrador
                        antes de autorizar el restablecimiento
                        de tu contraseña.
                      </p>

                    </div>

                    <button
                      type="submit"
                      className="login-submit"
                    >
                      <KeyRound size={19} />
                      Solicitar recuperación
                    </button>

                  </form>

                ) : (

                  /* SOLICITUD ENVIADA */

                  <div className="login-success">

                    <div className="login-success-icon">
                      <Clock3 size={30} />
                    </div>

                    <h3>Solicitud registrada</h3>

                    <p>
                      Tu solicitud de recuperación ha sido enviada
                      para revisión del administrador.
                    </p>

                    <span className="login-pending-label">
                      Pendiente de aprobación
                    </span>

                    <button
                      type="button"
                      className="login-success-back"
                      onClick={volverLogin}
                    >
                      Volver al inicio de sesión
                    </button>

                  </div>

                )}

              </>

            )}

            {/* PIE */}

            <div className="login-bottom">
              © {new Date().getFullYear()} Parroquia San Juan Bautista
            </div>

          </div>

        </section>

      </div>

    </main>
  )
}

// ============================================
// CAMBIAR CONTRASEÑA
// ============================================

export function Clave({
  obligatorio,
  alCambiar,
}: {
  obligatorio: boolean
  alCambiar: () => void
}) {
  const guardar = (e: FormEvent<HTMLFormElement>) => {
    const f = e.currentTarget
    const d = campos(e)

    if (d.nueva !== d.repetir) {
      return alert('Las contraseñas no coinciden')
    }

    intentar(async () => {
      await api('/auth/cambiar-clave', 'POST', {
        actual: d.actual,
        nueva: d.nueva,
      })

      f.reset()
      alert('Contraseña actualizada')
      alCambiar()
    })
  }

  return (
    <form
      onSubmit={guardar}
      className="card max-w-sm space-y-3"
    >

      <h2 className="text-lg font-bold">
        Cambiar contraseña
      </h2>

      {obligatorio && (
        <p className="text-sm text-fuego">
          Cambia tu contraseña inicial para continuar.
        </p>
      )}

      <input
        name="actual"
        type="password"
        className="inp"
        placeholder="Actual"
        required
      />

      <input
        name="nueva"
        type="password"
        className="inp"
        placeholder="Nueva (mínimo 8)"
        minLength={8}
        required
      />

      <input
        name="repetir"
        type="password"
        className="inp"
        placeholder="Repetir nueva"
        required
      />

      <button className="btn">
        Guardar
      </button>

    </form>
  )
}

// ============================================
// ESCANEAR CÓDIGO QR
// ============================================

export function Escanear() {
  const lector = useRef<Html5Qrcode | null>(null)

  const [activo, setActivo] = useState(false)
  const [mensaje, setMensaje] = useState('')

  const parar = async () => {
    const l = lector.current
    lector.current = null

    if (l?.isScanning) {
      await l.stop()
    }

    setActivo(false)
  }

  useEffect(() => {
    return () => {
      void parar()
    }
  }, [])

  const iniciar = async () => {
    setMensaje('')
    setActivo(true)

    const l = new Html5Qrcode('lector')
    lector.current = l

    let leido = false

    try {
      await l.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: 220 },

        async (qrToken) => {
          if (leido) return

          leido = true
          await parar()

          try {
            const r = await api<{ estado: string }>(
              '/asistencias/escanear',
              'POST',
              { qrToken }
            )

            setMensaje(
              r.estado === 'TARDANZA'
                ? 'Registrado con tardanza'
                : '¡Asistencia registrada!'
            )

          } catch (e) {
            setMensaje((e as Error).message)
          }
        },

        undefined
      )

    } catch {
      setActivo(false)

      setMensaje(
        'No se pudo abrir la cámara. Revisa el permiso.'
      )
    }
  }

  return (
    <div className="card mx-auto max-w-sm space-y-3 text-center">

      <h2 className="text-lg font-bold">
        Escanea el QR del evento
      </h2>

      <div id="lector" />

      {activo ? (

        <button
          className="btn2"
          onClick={parar}
        >
          Cancelar
        </button>

      ) : (

        <button
          className="btn"
          onClick={iniciar}
        >
          <Camera size={18} />
          Abrir cámara
        </button>

      )}

      {mensaje && (
        <p className="font-medium">
          {mensaje}
        </p>
      )}

    </div>
  )
}
