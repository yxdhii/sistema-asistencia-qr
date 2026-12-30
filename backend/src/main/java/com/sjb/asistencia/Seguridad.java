package com.sjb.asistencia;
import com.nimbusds.jose.jwk.source.ImmutableSecret;
import java.util.List;
import javax.crypto.spec.SecretKeySpec;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.*;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.security.oauth2.server.resource.authentication.*;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.web.cors.*;
@Configuration @EnableMethodSecurity public class Seguridad {
 @Value("${app.jwt-secret}") String secreto;
 @Value("${app.frontend}") String frontend;
 SecretKeySpec key(){ return new SecretKeySpec(secreto.getBytes(java.nio.charset.StandardCharsets.UTF_8),"HmacSHA256"); }
 @Bean PasswordEncoder encoder(){ return new BCryptPasswordEncoder(); }
 @Bean JwtEncoder jwtEncoder(){ return new NimbusJwtEncoder(new ImmutableSecret<>(key())); }
 @Bean JwtDecoder jwtDecoder(){ return NimbusJwtDecoder.withSecretKey(key()).macAlgorithm(MacAlgorithm.HS256).build(); }
 @Bean SecurityFilterChain chain(HttpSecurity http) throws Exception {
  var roles=new JwtGrantedAuthoritiesConverter(); roles.setAuthoritiesClaimName("rol"); roles.setAuthorityPrefix("ROLE_");
  var conv=new JwtAuthenticationConverter(); conv.setJwtGrantedAuthoritiesConverter(roles);
  return http.csrf(c->c.disable()).cors(Customizer.withDefaults())
   .sessionManagement(s->s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
   .authorizeHttpRequests(a->a.requestMatchers("/api/auth/login","/ws/**","/error").permitAll().anyRequest().authenticated())
   .oauth2ResourceServer(o->o.jwt(j->j.jwtAuthenticationConverter(conv))).build();
 }
 @Bean CorsConfigurationSource corsConfigurationSource(){
  var c=new CorsConfiguration(); c.setAllowedOrigins(List.of(frontend)); c.setAllowedMethods(List.of("*")); c.setAllowedHeaders(List.of("*"));
  var s=new UrlBasedCorsConfigurationSource(); s.registerCorsConfiguration("/**",c); return s;
 }
}
