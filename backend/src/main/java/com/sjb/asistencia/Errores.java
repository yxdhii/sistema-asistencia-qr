package com.sjb.asistencia;
import java.util.Map;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
@RestControllerAdvice public class Errores {
 @ExceptionHandler ResponseEntity<?> estado(ResponseStatusException e){ return ResponseEntity.status(e.getStatusCode()).body(Map.of("mensaje",String.valueOf(e.getReason()))); }
 @ExceptionHandler ResponseEntity<?> datos(DataIntegrityViolationException e){ return ResponseEntity.status(409).body(Map.of("mensaje","Dato duplicado o no válido (DNI, salón o catequista principal)")); }
}
