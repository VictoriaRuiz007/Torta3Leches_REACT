package backend.model;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

import jakarta.persistence.*;
import lombok.*;

@Data 
@Entity 
@Table (name = "pedidos")
//conecta flujo carrito para contador de pedidos de admin
public class Pedido {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "usuario_run") // Puede ser null si permites comprar sin iniciar sesión
    private Usuario usuario;

    @Column(name = "fecha_pedido", nullable = false)
    private LocalDateTime fechaPedido = LocalDateTime.now();

    @Column(nullable = false)
    private Integer total;

    @Column(length = 30, nullable = false)
    private String estado = "COMPLETADO";

    @OneToMany(mappedBy = "pedido", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<DetallePedido> detalles = new ArrayList<>();

    public void agregarDetalle(DetallePedido detalle) {
    if (this.detalles == null) {
        this.detalles = new ArrayList<>();
    }
    this.detalles.add(detalle);
    detalle.setPedido(this);
}
}
