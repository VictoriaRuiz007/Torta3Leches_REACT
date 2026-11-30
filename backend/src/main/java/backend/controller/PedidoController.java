package backend.controller;

import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import backend.dto.CrearPedidoDTO;
import backend.dto.PedidoResponseDTO;
import backend.model.Pedido;
import backend.service.PedidoService;

import java.util.List;

@RestController
@RequestMapping("/api/pedidos")
public class PedidoController {

    @Autowired
    private PedidoService pedidoService;

    // GET /api/pedidos
    @GetMapping
    public ResponseEntity<List<PedidoResponseDTO>> listarTodos() {
        List<PedidoResponseDTO> lista = pedidoService.listarTodos()
                .stream()
                .map(PedidoResponseDTO::fromEntity)
                .toList();
        return ResponseEntity.ok(lista);
    }

    // GET /api/pedidos/{id}
    @GetMapping("/{id}")
    public ResponseEntity<PedidoResponseDTO> obtenerPorId(@PathVariable Long id) {
        Pedido pedido = pedidoService.obtenerPorId(id)
                .orElseThrow(() -> new RuntimeException("Pedido no encontrado con ID: " + id));
        return ResponseEntity.ok(PedidoResponseDTO.fromEntity(pedido));
    }

    // GET /api/pedidos/usuario/{run}
    @GetMapping("/usuario/{run}")
    public ResponseEntity<List<PedidoResponseDTO>> listarPorUsuario(@PathVariable String run) {
        List<PedidoResponseDTO> lista = pedidoService.listarPorUsuario(run)
                .stream()
                .map(PedidoResponseDTO::fromEntity)
                .toList();
        return ResponseEntity.ok(lista);
    }

    // POST /api/pedidos (Carrito - Finalizar compra)
    @PostMapping
    public ResponseEntity<PedidoResponseDTO> crearPedido(@Valid @RequestBody CrearPedidoDTO pedidoDTO) {
        Pedido nuevoPedido = pedidoService.crearPedido(pedidoDTO);
        return ResponseEntity.status(HttpStatus.CREATED).body(PedidoResponseDTO.fromEntity(nuevoPedido));
    }
}