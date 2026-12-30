package com.sjb.asistencia;
import java.util.*;
import org.springframework.data.jpa.repository.*;
public interface EventoRepo extends JpaRepository<Evento,Long> { Optional<Evento> findByQrToken(String t); }
