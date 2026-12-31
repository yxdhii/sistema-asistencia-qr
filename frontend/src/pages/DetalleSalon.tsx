import {
  ArrowLeft,
  School,
  Users,
  UserRound,
  GraduationCap,
} from "lucide-react";
import { useDatos, type Persona, type Salon } from "../api";
import "../styles/detalle-salon.css";

interface Props {
  salonId: number;
  volver: () => void;
}

export default function DetalleSalon({ salonId, volver }: Props) {
  const salones = useDatos<Salon[]>("/salones", []);
  const personas = useDatos<Persona[]>("/usuarios", []);

  const salon = salones.datos.find((s) => s.id === salonId);

  const integrantes = personas.datos.filter((p) =>
    p.salones.some((a) => a.salonId === salonId),
  );

  const catecumenos = integrantes.filter((p) => p.rol === "CATECUMENO");
  const catequistas = integrantes.filter((p) => p.rol === "CATEQUISTA");
  const coordinadores = integrantes.filter((p) => p.rol === "COORDINADOR");

  // Si la consulta de salones falla, mostramos el error.
  if (salones.error) {
    return (
      <div className="detalle-salon">
        <button className="ds-back" onClick={volver}>
          <ArrowLeft size={17} /> Volver a salones
        </button>

        <div className="ds-empty">
          <School size={35} />
          <h2>No se pudo cargar el salón</h2>
          <p>{salones.error}</p>
        </div>
      </div>
    );
  }

  // Si la lista ya tiene datos y el salón no existe.
  if (salones.datos.length > 0 && !salon) {
    return (
      <div className="detalle-salon">
        <button className="ds-back" onClick={volver}>
          <ArrowLeft size={17} /> Volver a salones
        </button>

        <div className="ds-empty">
          <School size={35} />
          <h2>No se encontró el salón</h2>
          <p>El salón seleccionado no está disponible.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="detalle-salon">
      <button className="ds-back" onClick={volver}>
        <ArrowLeft size={17} />
        Volver a gestión de salones
      </button>

      <div className="ds-header">
        <div>
          <span className="ds-eyebrow">GESTIÓN DE COMUNIDADES</span>
          <h1>Salón {salon?.numero ?? "..."}</h1>
          <p>Información de la comunidad y sus integrantes.</p>
        </div>

        <div className="ds-header-icon">
          <School size={30} />
        </div>
      </div>

      {personas.error && <p className="ds-error">{personas.error}</p>}

      <section className="ds-summary">
        <div className="ds-summary-title">
          <div className="ds-summary-icon">
            <School size={23} />
          </div>
          <div>
            <h2>Comunidad {salon?.numero ?? "..."}</h2>
            <p>Información general del salón</p>
          </div>
        </div>

        <div className="ds-summary-data">
          <div>
            <span>Número de salón</span>
            <strong>{salon?.numero ?? "—"}</strong>
          </div>

          <div>
            <span>Capacidad referencial</span>
            <strong>{salon?.capacidad ?? "No especificada"}</strong>
          </div>

          <div>
            <span>Total de integrantes</span>
            <strong>{integrantes.length}</strong>
          </div>
        </div>
      </section>

      <div className="ds-stats">
        <div className="ds-stat">
          <div className="ds-stat-icon blue">
            <GraduationCap size={21} />
          </div>
          <span>Catecúmenos</span>
          <strong>{catecumenos.length}</strong>
        </div>

        <div className="ds-stat">
          <div className="ds-stat-icon teal">
            <UserRound size={21} />
          </div>
          <span>Catequistas</span>
          <strong>{catequistas.length}</strong>
        </div>

        <div className="ds-stat">
          <div className="ds-stat-icon orange">
            <Users size={21} />
          </div>
          <span>Coordinadores</span>
          <strong>{coordinadores.length}</strong>
        </div>
      </div>

      <section className="ds-section">
        <div className="ds-section-heading">
          <div>
            <h2>Catequistas asignados</h2>
            <p>Personal responsable de esta comunidad.</p>
          </div>
          <span className="ds-count">{catequistas.length}</span>
        </div>

        {catequistas.length > 0 ? (
          <div className="ds-people-list">
            {catequistas.map((p) => {
              const asignacion = p.salones.find((a) => a.salonId === salonId);

              return (
                <article className="ds-person" key={p.id}>
                  <div className="ds-avatar">
                    {p.nombres.charAt(0).toUpperCase()}
                  </div>

                  <div className="ds-person-info">
                    <strong>
                      {p.nombres} {p.apellidos}
                    </strong>
                    <span>DNI: {p.dni}</span>
                  </div>

                  <span className="ds-role">
                    {asignacion?.tipo === "PRINCIPAL"
                      ? "Principal"
                      : "Auxiliar"}
                  </span>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="ds-empty">
            <UserRound size={28} />
            <p>No hay catequistas asignados a este salón.</p>
          </div>
        )}
      </section>

      <section className="ds-section">
        <div className="ds-section-heading">
          <div>
            <h2>Catecúmenos inscritos</h2>
            <p>Participantes registrados en esta comunidad.</p>
          </div>
          <span className="ds-count">{catecumenos.length}</span>
        </div>

        {catecumenos.length > 0 ? (
          <div className="ds-table-wrapper">
            <table className="ds-table">
              <thead>
                <tr>
                  <th>Nombre completo</th>
                  <th>DNI</th>
                  <th>Edad</th>
                  <th>Sexo</th>
                </tr>
              </thead>

              <tbody>
                {catecumenos.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <strong>
                        {p.apellidos}, {p.nombres}
                      </strong>
                    </td>
                    <td>{p.dni}</td>
                    <td>{p.edad || "—"}</td>
                    <td>{p.sexo || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="ds-empty">
            <Users size={28} />
            <p>Aún no hay catecúmenos inscritos en este salón.</p>
          </div>
        )}
      </section>
    </div>
  );
}
