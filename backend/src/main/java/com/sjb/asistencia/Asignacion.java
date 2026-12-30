package com.sjb.asistencia;
import jakarta.persistence.*;
import java.time.*;
@Entity public class Asignacion {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) public Long id;
 public Long usuarioId, salonId; public String tipo;
}
