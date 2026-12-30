package com.sjb.asistencia;
import jakarta.persistence.*;
import java.time.*;
@Entity public class Usuario {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) public Long id;
 @Enumerated(EnumType.STRING) public Rol rol; public String nombres, apellidos, dni, sexo, passwordHash; public LocalDate fechaNacimiento; public boolean debeCambiar=true;
}
