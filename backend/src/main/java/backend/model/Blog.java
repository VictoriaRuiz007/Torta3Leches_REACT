package backend.model;

import jakarta.persistence.*;
import lombok.*;

@Data 
@Entity 
@Table (name = "blogs")
public class Blog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 150)
    private String titulo;

    @Column(name = "descripcion_corta", nullable = false, length = 500)
    private String descripcionCorta;
    
    @Column(name = "descripcion_larga", nullable = false, columnDefinition = "TEXT")
    private String descripcionLarga;

    @Column(nullable = false)
    private String imagen; // URL o ruta de la imagen
}
