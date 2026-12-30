package com.sjb.asistencia;
import jakarta.persistence.*;
import java.time.*;
@Entity public class Evento {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) public Long id;
 public String nombre, qrToken; public LocalDate fecha; public LocalTime horaInicio, horaFin;
}
