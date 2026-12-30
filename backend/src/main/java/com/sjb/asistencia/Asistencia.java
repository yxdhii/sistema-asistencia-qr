package com.sjb.asistencia;
import jakarta.persistence.*;
import java.time.*;
@Entity public class Asistencia {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) public Long id;
 public Long eventoId, usuarioId; public String estado; public Instant registradoEn;
}
