package backend.repository;


import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

public interface PedidoRepository extends JpaRepository<PedidoRepository, Long> {
    List<PedidoRepository> findByUsuarioRun(String run);

}
