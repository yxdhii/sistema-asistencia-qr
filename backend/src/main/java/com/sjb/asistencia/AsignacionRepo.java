package com.sjb.asistencia;
import java.util.*;
import org.springframework.data.jpa.repository.*;
public interface AsignacionRepo extends JpaRepository<Asignacion,Long> { List<Asignacion> findByUsuarioId(Long id); List<Asignacion> findBySalonId(Long id); long countBySalonIdAndTipo(Long s,String t); @Modifying @Query("delete from Asignacion a where a.usuarioId=?1") void borrar(Long usuarioId); }
