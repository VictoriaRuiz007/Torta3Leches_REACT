package backend.model;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

import jakarta.persistence.*;
import lombok.*;

@Data 
@Entity 
@Table (name = "carrito")
public class Carrito {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long usuarioId;
    private LocalDateTime fechaCreacion = LocalDateTime.now();
    private String estado; // Ej: "ACTIVO", "FINALIZADO"

    // Relación 1 a muchos: un carrito tiene varios ítems
    @OneToMany(mappedBy = "carrito", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<ItemCarrito> items = new ArrayList<>();

    // Método auxiliar para mantener sincronizada la relación
    public void agregarItem(ItemCarrito item) {
        items.add(item);
        item.setCarrito(this);
    }

    public Integer getTotalGeneral() {
        return items.stream()
                .mapToInt(ItemCarrito::getSubtotal)
                .sum();
    }
}