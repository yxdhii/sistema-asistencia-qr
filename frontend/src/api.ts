import { useCallback, useEffect, useState } from 'react'
export const URL_API: string = import.meta.env.VITE_API_URL ?? 'http://localhost:8080'
export type Rol = 'ADMIN' | 'COORDINADOR' | 'CATEQUISTA' | 'CATECUMENO'
export interface Sesion { token: string; rol: Rol; nombres: string; debeCambiar: boolean }
export interface Salon { id: number; numero: number; capacidad: number | null }
export interface Persona { id: number; rol: Rol; nombres: string; apellidos: string; dni: string; fechaNacimiento: string | null; edad: number; sexo: string | null; salones: { salonId: number; tipo: string }[] }
export interface Evento { id: number; nombre: string; fecha: string; horaInicio: string; horaFin: string; qrToken?: string }
export interface Resumen { salonId: number; salon: number; faltan: number; catecumenos: { usuarioId: number; nombre: string; estado: string; hora: string | null }[] }

export const sesion = (): Sesion | null => JSON.parse(sessionStorage.getItem('sesion') ?? 'null')

export async function api<T = unknown>(ruta: string, method = 'GET', body?: unknown): Promise<T> {
  const s = sesion()
  const r = await fetch(URL_API + '/api' + ruta, {
    method,
    headers: { 'Content-Type': 'application/json', ...(s && ruta !== '/auth/login' ? { Authorization: 'Bearer ' + s.token } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  }).catch(() => { throw new Error('No hay conexión con el servidor. ¿Está encendido el backend?') })
  const texto = await r.text()
  const data = texto ? JSON.parse(texto) : null
  if (r.status === 401 && s && ruta !== '/auth/login') { sessionStorage.clear(); location.reload() }
  if (!r.ok) throw new Error(data?.mensaje ?? (r.status === 403 ? 'No tienes permiso' : 'Revisa los datos enviados'))
  return data as T
}

export function useDatos<T>(ruta: string | null, inicial: T) {
  const [datos, setDatos] = useState<T>(inicial)
  const [error, setError] = useState('')
  const recargar = useCallback(() => {
    if (ruta) api<T>(ruta).then(d => { setDatos(d); setError('') }).catch(e => setError(e.message))
  }, [ruta])
  useEffect(recargar, [recargar])
  return { datos, error, recargar }
}
export const intentar = (f: () => Promise<unknown>) => f().catch(e => alert(e.message))
