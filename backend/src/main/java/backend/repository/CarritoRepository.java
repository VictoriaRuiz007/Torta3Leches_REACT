package backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import backend.model.Carrito;

public interface CarritoRepository extends JpaRepository<Carrito, Long> {

}
