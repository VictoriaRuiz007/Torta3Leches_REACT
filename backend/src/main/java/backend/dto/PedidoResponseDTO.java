package backend.dto;

import java.time.LocalDateTime;
import java.util.List;

import backend.model.Pedido;
import lombok.*;

@Getter
@Setter
public class PedidoResponseDTO {
    private Long id;
    private String usuarioRun;
    private LocalDateTime fechaPedido;
    private Integer total;
    private String estado;
    private List<DetalleResponse> detalles;

    @Getter
    @Setter
    public static class DetalleResponse {
        private Long productoId;
        private String nombreProducto;
        private Integer cantidad;
        private Integer precioUnitario;
        private Integer subtotal;
    }

    public static PedidoResponseDTO fromEntity(Pedido pedido) {
        PedidoResponseDTO dto = new PedidoResponseDTO();
        dto.setId(pedido.getId());
        dto.setUsuarioRun(pedido.getUsuario() != null ? pedido.getUsuario().getRun() : null);
        dto.setFechaPedido(pedido.getFechaPedido());
        dto.setTotal(pedido.getTotal());
        dto.setEstado(pedido.getEstado());

        List<DetalleResponse> items = pedido.getDetalles().stream().map(det -> {
            DetalleResponse d = new DetalleResponse();
            d.setProductoId(det.getProducto().getId());
            d.setNombreProducto(det.getProducto().getNombre());
            d.setCantidad(det.getCantidad());
            d.setPrecioUnitario(det.getPrecioUnitario());
            d.setSubtotal(det.getSubtotal());
            return d;
        }).toList();

        dto.setDetalles(items);
        return dto;
    }
}
