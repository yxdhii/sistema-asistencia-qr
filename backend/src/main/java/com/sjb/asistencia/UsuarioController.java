package com.sjb.asistencia;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.time.*;
import java.util.*;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
@RestController @RequestMapping("/api") @PreAuthorize("hasRole('ADMIN')") public class UsuarioController {
 record SalonRol(@NotNull Long salonId,String tipo){}
 record Datos(@NotNull Rol rol,@NotBlank String nombres,@NotBlank String apellidos,@Pattern(regexp="\\d{8}") @NotNull String dni,
  @NotNull @Past LocalDate fechaNacimiento,@Pattern(regexp="[MF]") @NotNull String sexo,List<@Valid SalonRol> salones){}
 record Vista(Long id,Rol rol,String nombres,String apellidos,String dni,LocalDate fechaNacimiento,int edad,String sexo,List<Asignacion> salones){}
 final UsuarioRepo repo; final AsignacionRepo asig; final SalonRepo salones; final PasswordEncoder enc;
 UsuarioController(UsuarioRepo r,AsignacionRepo a,SalonRepo s,PasswordEncoder e){repo=r;asig=a;salones=s;enc=e;}
 static ResponseStatusException mal(String m){ return new ResponseStatusException(HttpStatus.BAD_REQUEST,m); }
 String inicial(Usuario u){ return u.apellidos.substring(0,1).toUpperCase()+u.dni; }
 Vista vista(Usuario u){ return new Vista(u.id,u.rol,u.nombres,u.apellidos,u.dni,u.fechaNacimiento,u.fechaNacimiento==null?0:Period.between(u.fechaNacimiento,LocalDate.now()).getYears(),u.sexo,asig.findByUsuarioId(u.id)); }
 Usuario buscar(Long id){ return repo.findById(id).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"No existe")); }
 @GetMapping("/usuarios") List<Vista> listar(){ return repo.findAll().stream().map(this::vista).toList(); }
 @GetMapping("/salones") @PreAuthorize("isAuthenticated()") List<Salon> salones(){ return salones.findAll(); }
 @PostMapping("/salones") Salon salon(@RequestBody Salon s){ s.id=null; return salones.save(s); }
 @PostMapping("/usuarios") @Transactional Object crear(@Valid @RequestBody Datos d){
  var u=new Usuario(); copiar(u,d); u.passwordHash=enc.encode(inicial(u)); repo.save(u); asignar(u,d);
  return Map.of("id",u.id,"usuario",u.dni,"passwordInicial",inicial(u));
 }
 @PutMapping("/usuarios/{id}") @Transactional Vista editar(@PathVariable Long id,@Valid @RequestBody Datos d){
  var u=buscar(id); copiar(u,d); repo.save(u); asignar(u,d); return vista(u);
 }
 @PostMapping("/usuarios/{id}/restablecer") Object restablecer(@PathVariable Long id){
  var u=buscar(id); u.passwordHash=enc.encode(inicial(u)); u.debeCambiar=true; repo.save(u);
  return Map.of("usuario",u.dni,"passwordInicial",inicial(u));
 }
 @DeleteMapping("/usuarios/{id}") void eliminar(@PathVariable Long id,Authentication a){
  var u=buscar(id); if(u.dni.equals(a.getName())) throw mal("No puedes eliminar tu cuenta"); repo.delete(u);
 }
 void copiar(Usuario u,Datos d){ u.rol=d.rol(); u.nombres=d.nombres().trim(); u.apellidos=d.apellidos().trim(); u.dni=d.dni(); u.fechaNacimiento=d.fechaNacimiento(); u.sexo=d.sexo(); }
 void asignar(Usuario u,Datos d){
  asig.borrar(u.id);
  var lista=d.salones()==null?List.<SalonRol>of():d.salones();
  if(u.rol==Rol.CATECUMENO && lista.size()!=1) throw mal("El catecúmeno debe tener un solo salón");
  if(u.rol!=Rol.CATECUMENO && u.rol!=Rol.CATEQUISTA) return;
  for(var s:lista){
   var salon=salones.findById(s.salonId()).orElseThrow(()->mal("Salón no válido"));
   var a=new Asignacion(); a.usuarioId=u.id; a.salonId=salon.id;
   a.tipo=u.rol==Rol.CATECUMENO?"INSCRITO":"PRINCIPAL".equals(s.tipo())?"PRINCIPAL":"AUXILIAR";
   if(u.rol==Rol.CATECUMENO && salon.capacidad!=null && asig.countBySalonIdAndTipo(salon.id,"INSCRITO")>=salon.capacidad) throw mal("El salón está lleno");
   asig.save(a);
  }
 }
}
