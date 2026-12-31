
import { useState, type FormEvent } from 'react'
import { KeyRound, LockKeyhole, ShieldCheck, Save } from 'lucide-react'
import { api, intentar } from '../api'
import '../styles/clave.css'

interface ClaveProps {
  obligatorio: boolean
  alCambiar: () => void
}

export default function Clave({
  obligatorio,
  alCambiar,
}: ClaveProps) {
  const [mostrarActual, setMostrarActual] = useState(false)
  const [mostrarNueva, setMostrarNueva] = useState(false)
  const [mostrarRepetir, setMostrarRepetir] = useState(false)

  const guardar = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    const formulario = e.currentTarget
    const datos = Object.fromEntries(
      new FormData(formulario)
    ) as Record<string, string>

    if (datos.nueva !== datos.repetir) {
      alert('Las contraseñas no coinciden')
      return
    }

    intentar(async () => {
      await api('/auth/cambiar-clave', 'POST', {
        actual: datos.actual,
        nueva: datos.nueva,
      })

      formulario.reset()
      setMostrarActual(false)
      setMostrarNueva(false)
      setMostrarRepetir(false)

      alert('Contraseña actualizada')
      alCambiar()
    })
  }

  return (
    <div className="clave-page">
      <div className="clave-container">

        <div className="clave-heading">
          <div className="clave-heading-icon">
            <KeyRound size={25} />
          </div>

          <div>
            <span className="clave-overline">
              SEGURIDAD DE LA CUENTA
            </span>
            <h1>Mi clave</h1>
            <p>
              Actualiza tu contraseña para mantener segura tu cuenta.
            </p>
          </div>
        </div>

        {obligatorio && (
          <div className="clave-warning">
            <ShieldCheck size={21} />
            <div>
              <strong>Actualización obligatoria</strong>
              <p>
                Cambia tu contraseña inicial para continuar utilizando
                el sistema.
              </p>
            </div>
          </div>
        )}

        <form className="clave-card" onSubmit={guardar}>
          <div className="clave-card-heading">
            <div className="clave-card-icon">
              <LockKeyhole size={20} />
            </div>
            <div>
              <h2>Cambiar contraseña</h2>
              <p>Completa los siguientes campos.</p>
            </div>
          </div>

          <div className="clave-fields">

            <div className="clave-field">
              <label htmlFor="clave-actual">
                Contraseña actual
              </label>
              <div className="clave-input-wrap">
                <LockKeyhole size={18} />
                <input
                  id="clave-actual"
                  name="actual"
                  type={mostrarActual ? 'text' : 'password'}
                  placeholder="Ingresa tu contraseña actual"
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  className="clave-toggle"
                  onClick={() => setMostrarActual(!mostrarActual)}
                  aria-label={mostrarActual ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                >
                  {mostrarActual ? 'Ocultar' : 'Mostrar'}
                </button>
              </div>
            </div>

            <div className="clave-field">
              <label htmlFor="clave-nueva">
                Nueva contraseña
              </label>
              <div className="clave-input-wrap">
                <LockKeyhole size={18} />
                <input
                  id="clave-nueva"
                  name="nueva"
                  type={mostrarNueva ? 'text' : 'password'}
                  placeholder="Ingresa tu nueva contraseña"
                  autoComplete="new-password"
                  minLength={8}
                  required
                />
                <button
                  type="button"
                  className="clave-toggle"
                  onClick={() => setMostrarNueva(!mostrarNueva)}
                  aria-label={mostrarNueva ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                >
                  {mostrarNueva ? 'Ocultar' : 'Mostrar'}
                </button>
              </div>
              <span className="clave-hint">
                La contraseña debe tener al menos 8 caracteres.
              </span>
            </div>

            <div className="clave-field">
              <label htmlFor="clave-repetir">
                Confirmar nueva contraseña
              </label>
              <div className="clave-input-wrap">
                <LockKeyhole size={18} />
                <input
                  id="clave-repetir"
                  name="repetir"
                  type={mostrarRepetir ? 'text' : 'password'}
                  placeholder="Vuelve a escribir tu contraseña"
                  autoComplete="new-password"
                  minLength={8}
                  required
                />
                <button
                  type="button"
                  className="clave-toggle"
                  onClick={() => setMostrarRepetir(!mostrarRepetir)}
                  aria-label={mostrarRepetir ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                >
                  {mostrarRepetir ? 'Ocultar' : 'Mostrar'}
                </button>
              </div>
            </div>

          </div>

          <div className="clave-footer">
            <div className="clave-security-note">
              <ShieldCheck size={18} />
              <span>Tu contraseña se actualizará de forma segura.</span>
            </div>

            <button type="submit" className="clave-save">
              <Save size={18} />
              Guardar cambios
            </button>
          </div>
        </form>

      </div>
    </div>
  )
}
