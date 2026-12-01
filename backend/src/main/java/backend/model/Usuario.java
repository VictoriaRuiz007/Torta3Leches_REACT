package backend.model;

import java.time.LocalDate;
import java.time.LocalDateTime;

import jakarta.persistence.*;
import lombok.*;

@Data 
@Entity 
@Table(name = "usuarios")
public class Usuario {
    @Id
    @Column(length = 9, nullable = false, unique = true)
    private String run;

    @Column(length = 50, nullable = false)
    private String nombre;

    @Column(length = 100, nullable = false)
    private String apellidos;

    @Column(length = 100, nullable = false, unique = true)
    private String correo;

    @Column(length = 100, nullable = false)
    private String password;

    @Column(name = "fecha_nacimiento")
    private LocalDate fechaNacimiento;

    @Column(name = "tipo_usuario", length = 30, nullable = false)
    private String tipoUsuario; // "administrador", "vendedor", "cliente"

    @Column(length = 100, nullable = false)
    private String region;

    @Column(length = 100, nullable = false)
    private String comuna;

    @Column(length = 300, nullable = false)
    private String direccion;

    @Column(name = "fecha_registro", nullable = false)
    private LocalDateTime fechaRegistro = LocalDateTime.now();
}
