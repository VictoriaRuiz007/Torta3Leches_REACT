package backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import backend.model.DetallePedido;

public interface DetallePedidoRepository extends JpaRepository<DetallePedido, Long> {

}
