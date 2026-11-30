package backend.model;
import com.fasterxml.jackson.annotation.JsonIgnore;

import jakarta.persistence.*;
import lombok.*;

@Data 
@Entity 
@Table (name = "item_carrito")

public class ItemCarrito {
    @Id 
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "carrito_id", nullable = false)
    @JsonIgnore // Evita bucle infinito al convertir a JSON para React
    private Carrito carrito;


    @Column(name = "producto_id", nullable = false)
    private Long productoId;

    private String nombre;
    private Integer precio;
    private Integer cantidad;

    public Integer getSubtotal() {
        return (precio != null && cantidad != null) ? precio * cantidad : 0;
    }
}
