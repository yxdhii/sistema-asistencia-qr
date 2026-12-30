package com.sjb.asistencia;
import jakarta.persistence.*;
import java.time.*;
@Entity public class Salon {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) public Long id;
 public int numero; public Integer capacidad;
}
