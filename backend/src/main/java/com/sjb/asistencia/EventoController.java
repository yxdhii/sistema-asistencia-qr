package com.sjb.asistencia;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.time.*;
import java.util.*;
import org.springframework.http.HttpStatus;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
@RestController @RequestMapping("/api") public class EventoController {
 static final ZoneId LIMA=ZoneId.of("America/Lima");
 static final int ANTICIPACION=120, TOLERANCIA=15;
 record NuevoEvento(@NotBlank String nombre,@NotNull LocalDate fecha,@NotNull LocalTime horaInicio,@NotNull LocalTime horaFin){}
 record Escaneo(@NotBlank String qrToken){}
 record Manual(@NotNull @Pattern(regexp="ASISTIO|TARDANZA|FALTA") String estado){}
 record Fila(Long usuarioId,String nombre,String estado,Instant hora){}
 record Resumen(Long salonId,int salon,long faltan,List<Fila> catecumenos){}
 final EventoRepo eventos; final AsistenciaRepo asistencias; final UsuarioRepo usuarios; final AsignacionRepo asig; final SalonRepo salones; final SimpMessagingTemplate ws;
 EventoController(EventoRepo e,AsistenciaRepo a,UsuarioRepo u,AsignacionRepo g,SalonRepo s,SimpMessagingTemplate w){eventos=e;asistencias=a;usuarios=u;asig=g;salones=s;ws=w;}
 static ResponseStatusException error(HttpStatus s,String m){ return new ResponseStatusException(s,m); }
 Usuario yo(Authentication a){ return usuarios.findByDni(a.getName()).orElseThrow(()->error(HttpStatus.UNAUTHORIZED,"Cuenta no válida")); }
 Evento buscar(Long id){ return eventos.findById(id).orElseThrow(()->error(HttpStatus.NOT_FOUND,"Evento no encontrado")); }
 static LocalDateTime abre(Evento e){ return e.fecha.atTime(e.horaInicio).minusMinutes(ANTICIPACION); }

 @GetMapping("/eventos") List<Map<String,Object>> listar(Authentication a){
  var rol=yo(a).rol;
  return eventos.findAll().stream().map(e->{ Map<String,Object> m=new LinkedHashMap<>(Map.of("id",e.id,"nombre",e.nombre,"fecha",e.fecha,"horaInicio",e.horaInicio,"horaFin",e.horaFin));
   if(rol==Rol.ADMIN||rol==Rol.CATEQUISTA) m.put("qrToken",e.qrToken); return m; }).toList();
 }
 @PostMapping("/eventos") @PreAuthorize("hasRole('ADMIN')") Evento crear(@Valid @RequestBody NuevoEvento n){
  if(!n.horaFin().isAfter(n.horaInicio())) throw error(HttpStatus.BAD_REQUEST,"La hora final debe ser posterior");
  var e=new Evento(); e.nombre=n.nombre(); e.fecha=n.fecha(); e.horaInicio=n.horaInicio(); e.horaFin=n.horaFin(); e.qrToken=UUID.randomUUID().toString(); return eventos.save(e);
 }
 @DeleteMapping("/eventos/{id}") @PreAuthorize("hasRole('ADMIN')") void eliminar(@PathVariable Long id){ eventos.delete(buscar(id)); }

 @PostMapping("/asistencias/escanear") @PreAuthorize("hasRole('CATECUMENO')") Object escanear(@Valid @RequestBody Escaneo s,Authentication a){
  var e=eventos.findByQrToken(s.qrToken()).orElseThrow(()->error(HttpStatus.NOT_FOUND,"QR no válido"));
  var ahora=LocalDateTime.now(LIMA);
  if(ahora.isBefore(abre(e))||ahora.isAfter(e.fecha.atTime(e.horaFin))) throw error(HttpStatus.BAD_REQUEST,"El registro no está abierto");
  var u=yo(a);
  if(asistencias.findByEventoIdAndUsuarioId(e.id,u.id).isPresent()) throw error(HttpStatus.CONFLICT,"Ya registraste tu asistencia");
  return guardar(new Asistencia(),e.id,u.id,ahora.isAfter(e.fecha.atTime(e.horaInicio).plusMinutes(TOLERANCIA))?"TARDANZA":"ASISTIO");
 }
 @PutMapping("/eventos/{eventoId}/asistencias/{usuarioId}") @PreAuthorize("hasAnyRole('ADMIN','CATEQUISTA')")
 Object manual(@PathVariable Long eventoId,@PathVariable Long usuarioId,@Valid @RequestBody Manual m,Authentication a){
  var e=buscar(eventoId); var u=yo(a);
  var inscrito=asig.findByUsuarioId(usuarioId).stream().filter(x->x.tipo.equals("INSCRITO")).findFirst().orElseThrow(()->error(HttpStatus.BAD_REQUEST,"No es catecúmeno"));
  if(u.rol==Rol.CATEQUISTA && asig.findByUsuarioId(u.id).stream().noneMatch(x->x.salonId.equals(inscrito.salonId))) throw error(HttpStatus.FORBIDDEN,"No es tu salón");
  if(LocalDateTime.now(LIMA).isBefore(abre(e))) throw error(HttpStatus.BAD_REQUEST,"El registro aún no abre");
  return guardar(asistencias.findByEventoIdAndUsuarioId(eventoId,usuarioId).orElseGet(Asistencia::new),eventoId,usuarioId,m.estado());
 }
 Asistencia guardar(Asistencia x,Long e,Long u,String estado){
  x.eventoId=e; x.usuarioId=u; x.estado=estado; x.registradoEn=Instant.now(); asistencias.save(x);
  ws.convertAndSend("/topic/asistencias",(Object)Map.of("eventoId",e)); return x;
 }
 @GetMapping("/eventos/{id}/resumen") @PreAuthorize("hasAnyRole('ADMIN','COORDINADOR','CATEQUISTA')") List<Resumen> resumen(@PathVariable Long id,Authentication a){
  var e=buscar(id); var u=yo(a);
  var propios=asig.findByUsuarioId(u.id).stream().map(x->x.salonId).toList();
  var marcas=new HashMap<Long,Asistencia>(); asistencias.findByEventoId(id).forEach(x->marcas.put(x.usuarioId,x));
  var cerrado=LocalDateTime.now(LIMA).isAfter(e.fecha.atTime(e.horaFin));
  return salones.findAll().stream().filter(s->u.rol!=Rol.CATEQUISTA||propios.contains(s.id)).map(s->{
   var filas=asig.findBySalonId(s.id).stream().filter(x->x.tipo.equals("INSCRITO")).map(x->{
    var c=usuarios.findById(x.usuarioId).orElseThrow(); var m=marcas.get(c.id);
    return new Fila(c.id,c.apellidos+", "+c.nombres,m!=null?m.estado:cerrado?"FALTA":"PENDIENTE",m==null?null:m.registradoEn); }).toList();
   return new Resumen(s.id,s.numero,filas.stream().filter(f->f.estado().equals("FALTA")||f.estado().equals("PENDIENTE")).count(),filas);
  }).toList();
 }
}
