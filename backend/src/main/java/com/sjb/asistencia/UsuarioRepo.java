package com.sjb.asistencia;
import java.util.*;
import org.springframework.data.jpa.repository.*;
public interface UsuarioRepo extends JpaRepository<Usuario,Long> { Optional<Usuario> findByDni(String dni); }
