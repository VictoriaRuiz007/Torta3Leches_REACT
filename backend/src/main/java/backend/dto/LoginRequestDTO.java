package backend.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter 
@Setter 
public class LoginRequestDTO {

    @Email(message = "Formato: nombre@dominio.cl")
    @NotBlank(message = "El correo es obligatorio")
    @Size(max = 100, message = "No exceder los 100 caracteres")
    private String correo;

    @NotBlank(message="La contraseña es obligatoria")
    @Size(min=4, max = 10, message = "La contraseña debe tener entre 4 y 10 caracteres") 
    private String password;
}
