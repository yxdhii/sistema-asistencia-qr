package com.sjb.asistencia;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.time.*;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
@RestController @RequestMapping("/api/auth") public class AuthController {
 record Login(@NotBlank String dni,@NotBlank String password){}
 record Cambio(@NotBlank String actual,@Size(min=8,max=60) String nueva){}
 final UsuarioRepo repo; final PasswordEncoder enc; final JwtEncoder jwt;
 AuthController(UsuarioRepo r,PasswordEncoder e,JwtEncoder j){repo=r;enc=e;jwt=j;}
 @PostMapping("/login") Object login(@Valid @RequestBody Login l){
  var u=repo.findByDni(l.dni()).filter(x->enc.matches(l.password(),x.passwordHash))
   .orElseThrow(()->new ResponseStatusException(HttpStatus.UNAUTHORIZED,"DNI o contraseña incorrectos"));
  var claims=JwtClaimsSet.builder().subject(u.dni).claim("rol",u.rol.name()).issuedAt(Instant.now()).expiresAt(Instant.now().plus(Duration.ofHours(8))).build();
  var token=jwt.encode(JwtEncoderParameters.from(JwsHeader.with(MacAlgorithm.HS256).build(),claims)).getTokenValue();
  return Map.of("token",token,"rol",u.rol,"nombres",u.nombres,"debeCambiar",u.debeCambiar);
 }
 @PostMapping("/cambiar-clave") void cambiar(@Valid @RequestBody Cambio c,Authentication a){
  var u=repo.findByDni(a.getName()).orElseThrow(()->new ResponseStatusException(HttpStatus.UNAUTHORIZED));
  if(!enc.matches(c.actual(),u.passwordHash)) throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"La contraseña actual no coincide");
  u.passwordHash=enc.encode(c.nueva()); u.debeCambiar=false; repo.save(u);
 }
}
