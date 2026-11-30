package backend.service;

import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import backend.dto.CrearPedidoDTO;
import backend.dto.ItemPedidoDTO;
import backend.model.DetallePedido;
import backend.model.Pedido;
import backend.model.Producto;
import backend.model.Usuario;
import backend.repository.PedidoRepository;
import backend.repository.ProductoRepository;
import backend.repository.UsuarioRepository;

@Service
public class PedidoService {

    @Autowired
    private PedidoRepository pedidoRepository;

    @Autowired
    private ProductoRepository productoRepository;

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Transactional(readOnly = true)
    public List<Pedido> listarTodos() {
        return pedidoRepository.findAll();
    }

    @Transactional(readOnly = true)
    public Optional<Pedido> obtenerPorId(Long id) {
        return pedidoRepository.findById(id);
    }

    @Transactional(readOnly = true)
    public List<Pedido> listarPorUsuario(String run) {
        return pedidoRepository.findByUsuarioRun(run);
    }

    @Transactional(readOnly = true)
    public long contarPedidos() {
        return pedidoRepository.count();
    }

    @Transactional
    public Pedido crearPedido(CrearPedidoDTO pedidoDTO) {
        if (pedidoDTO.getItems() == null || pedidoDTO.getItems().isEmpty()) {
            throw new IllegalArgumentException("El carrito está vacío.");
        }

        Pedido pedido = new Pedido();

        // Asociar usuario si viene logueado
        if (pedidoDTO.getUsuarioRun() != null && !pedidoDTO.getUsuarioRun().isBlank()) {
            Usuario usuario = usuarioRepository.findById(pedidoDTO.getUsuarioRun())
                    .orElseThrow(() -> new RuntimeException("Usuario no encontrado con RUN: " + pedidoDTO.getUsuarioRun()));
            pedido.setUsuario(usuario);
        }

        int totalCalculado = 0;

        for (ItemPedidoDTO itemDTO : pedidoDTO.getItems()) {
            Producto producto = productoRepository.findById(itemDTO.getProductoId())
                    .orElseThrow(() -> new RuntimeException("Producto no encontrado con ID: " + itemDTO.getProductoId()));

            if (itemDTO.getCantidad() == null || itemDTO.getCantidad() <= 0) {
                throw new IllegalArgumentException("Cantidad inválida para el producto: " + producto.getNombre());
            }

            if (producto.getStock() < itemDTO.getCantidad()) {
                throw new IllegalArgumentException("Stock insuficiente para: " + producto.getNombre() +
                        " (disponible: " + producto.getStock() + ")");
            }

            // Descontar stock en la base de datos
            producto.setStock(producto.getStock() - itemDTO.getCantidad());
            productoRepository.save(producto);

            // Crear línea de detalle con el precio oficial de la BD
            DetallePedido detalle = new DetallePedido(producto, itemDTO.getCantidad(), producto.getPrecio());
            pedido.agregarDetalle(detalle);

            totalCalculado += detalle.getSubtotal();
        }

        pedido.setTotal(totalCalculado);
        pedido.setEstado("COMPLETADO");

        return pedidoRepository.save(pedido);
    }
}
