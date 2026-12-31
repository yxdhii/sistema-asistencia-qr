import { useState } from "react";
import {
  BarChart3,
  CalendarDays,
  ClipboardCheck,
  KeyRound,
  QrCode,
  LogOut,
  School,
  UserCog,
  Users,
} from "lucide-react";
import { sesion, type Rol } from "./api";
import { Escanear, Login } from "./pages/Cuenta";
import { Personas } from "./pages/Personas";
import Eventos from "./pages/Eventos";
import Catequistas from "./pages/Catequistas";
import Catecumenos from "./pages/Catecumenos";
import Salones from "./pages/Salones";
import DetalleSalon from "./pages/DetalleSalon";
import { Panel } from "./pages/Panel";
import Asistencias from "./pages/Asistencias";
import Clave from "./pages/Clave";
import "./styles/layout.css";

const menu: { id: string; texto: string; icono: typeof Users; roles: Rol[] }[] =
  [
    {
      id: "panel",
      texto: "Panel",
      icono: BarChart3,
      roles: ["ADMIN", "COORDINADOR", "CATEQUISTA"],
    },
    {
      id: "eventos",
      texto: "Eventos",
      icono: CalendarDays,
      roles: ["ADMIN", "CATEQUISTA"],
    },
    {
      id: "catequistas",
      texto: "Catequistas",
      icono: UserCog,
      roles: ["ADMIN"],
    },
    { id: "catecumenos", texto: "Catecúmenos", icono: Users, roles: ["ADMIN"] },
    { id: "salones", texto: "Salones", icono: School, roles: ["ADMIN"] },
    {
      id: "asistencias",
      texto: "Asistencias",
      icono: ClipboardCheck,
      roles: ["ADMIN", "COORDINADOR"],
    },
    { id: "escanear", texto: "Escanear", icono: QrCode, roles: ["CATECUMENO"] },
    {
      id: "clave",
      texto: "Mi clave",
      icono: KeyRound,
      roles: ["ADMIN", "COORDINADOR", "CATEQUISTA", "CATECUMENO"],
    },
  ];
const nombreRol: Record<Rol, string> = {
  ADMIN: "Administrador",
  COORDINADOR: "Coordinador",
  CATEQUISTA: "Catequista",
  CATECUMENO: "Catecúmeno",
};

export default function App() {
  const [s, setS] = useState(sesion);
  const [vista, setVista] = useState("");
  const [salon, setSalon] = useState<number>();
  if (!s) return <Login alEntrar={setS} />;
  const opciones = menu.filter((m) => m.roles.includes(s.rol));
  const actual = s.debeCambiar ? "clave" : vista || opciones[0].id;
  const ir = (id: string, filtro?: number) => {
    setVista(id);
    setSalon(filtro);
  };
  const salir = () => {
    sessionStorage.clear();
    setS(null);
    ir("");
  };
  return (
    <>
      <header>
        <img src="/logo.png" alt="Parroquia San Juan Bautista" />

        <div id="who">
          <div className="user-info">
            <strong>{s.nombres}</strong>
            <span>{nombreRol[s.rol]}</span>
          </div>

          <button
            className="logout-button"
            onClick={salir}
            title="Cerrar sesión"
            aria-label="Cerrar sesión"
          >
            <LogOut size={20} />
          </button>
        </div>
      </header>
      <nav>
        {!s.debeCambiar &&
          opciones.map(({ id, texto, icono: Icono }) => (
            <button
              key={id}
              className={actual === id ? "on" : ""}
              onClick={() => ir(id)}
            >
              <Icono size={18} />
              {texto}
            </button>
          ))}
      </nav>
      <main id="app">
        {actual === "panel" && <Panel rol={s.rol} />}
        {actual === "asistencias" && <Asistencias />}
        {actual === "eventos" && <Eventos admin={s.rol === "ADMIN"} />}
        {actual === "catequistas" && <Catequistas />}
        {actual === "catecumenos" && (
          <Catecumenos
            key={"c" + salon}
            filtro={salon}
            verTodos={() => setSalon(undefined)}
          />
        )}
        {actual === "salones" && (
          <Salones abrir={(id) => ir("detalle-salon", id)} />
        )}

        {actual === "detalle-salon" && salon !== undefined && (
          <DetalleSalon salonId={salon} volver={() => ir("salones")} />
        )}
        {actual === "escanear" && <Escanear />}
        {actual === "clave" && (
          <Clave
            obligatorio={s.debeCambiar}
            alCambiar={() => {
              const n = { ...s, debeCambiar: false };
              sessionStorage.setItem("sesion", JSON.stringify(n));
              setS(n);
            }}
          />
        )}
      </main>
    </>
  );
}
