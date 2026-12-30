package com.sjb.asistencia;
import org.springframework.boot.*;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
@SpringBootApplication public class App {
 public static void main(String[] a){ SpringApplication.run(App.class,a); }
 @Bean CommandLineRunner admin(UsuarioRepo repo, PasswordEncoder enc, @Value("${app.admin-dni}") String dni, @Value("${app.admin-password}") String clave){
  return args->{ if(repo.findByDni(dni).isPresent()) return;
   var u=new Usuario(); u.rol=Rol.ADMIN; u.nombres="Administrador"; u.apellidos="Parroquia"; u.dni=dni; u.passwordHash=enc.encode(clave); repo.save(u); };
 }
}
