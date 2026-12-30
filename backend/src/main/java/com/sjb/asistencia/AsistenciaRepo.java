package com.sjb.asistencia;
import java.util.*;
import org.springframework.data.jpa.repository.*;
public interface AsistenciaRepo extends JpaRepository<Asistencia,Long> { Optional<Asistencia> findByEventoIdAndUsuarioId(Long e,Long u); List<Asistencia> findByEventoId(Long e); }
