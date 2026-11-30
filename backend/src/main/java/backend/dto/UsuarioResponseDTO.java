package backend.dto;

import java.time.LocalDate;

import backend.model.Usuario;
import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class UsuarioResponseDTO {
    private String run;
    private String nombre;
    private String apellidos;
    private String correo;
    private LocalDate fechaNacimiento;
    private String tipoUsuario;
    private String region;
    private String comuna;
    private String direccion;
    private String token;

    public static UsuarioResponseDTO fromEntity(Usuario u){
        return fromEntity(u, null);
    }

    public static UsuarioResponseDTO fromEntity(Usuario u, String token) {
        return new UsuarioResponseDTO(
            u.getRun(),
            u.getNombre(),
            u.getApellidos(),
            u.getCorreo(),
            u.getFechaNacimiento(),
            u.getTipoUsuario(),
            u.getRegion(),
            u.getComuna(),
            u.getDireccion(),
            token
        );
    }
}
