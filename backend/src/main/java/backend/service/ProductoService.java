package backend.service;

import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import backend.model.Producto;
import backend.repository.ProductoRepository;

@Service 
public class ProductoService {
    @Autowired
    private ProductoRepository productoRepository;

    @Transactional(readOnly = true)
    public List<Producto> listarTodos() {
        return productoRepository.findAll();
    }

    @Transactional(readOnly = true)
    public List<Producto> listarPorCategoria(String categoria) {
        return productoRepository.findByCategoria(categoria);
    }

    @Transactional(readOnly = true)
    public Optional<Producto> obtenerPorId(Long id) {
        return productoRepository.findById(id);
    }

    @Transactional
    public Producto crearProducto(Producto producto) {
        if (productoRepository.existsByCodigoIgnoreCase(producto.getCodigo())) {
            throw new IllegalArgumentException("El código del producto ya existe.");
        }
        return productoRepository.save(producto);
    }

    @Transactional
    public Producto actualizarProducto(Long id, Producto datosActualizados) {
        Producto existente = productoRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Producto no encontrado con ID: " + id));

        // Validar si cambió el código y si ya pertenece a otro producto
        Optional<Producto> productoConMismoCodigo = productoRepository.findByCodigoIgnoreCase(datosActualizados.getCodigo());
        if (productoConMismoCodigo.isPresent() && !productoConMismoCodigo.get().getId().equals(id)) {
            throw new IllegalArgumentException("El código ya está asignado a otro producto.");
        }

        existente.setCodigo(datosActualizados.getCodigo());
        existente.setNombre(datosActualizados.getNombre());
        existente.setDescripcion(datosActualizados.getDescripcion());
        existente.setPrecio(datosActualizados.getPrecio());
        existente.setStock(datosActualizados.getStock());
        existente.setStockCritico(datosActualizados.getStockCritico());
        existente.setCategoria(datosActualizados.getCategoria());
        existente.setImagen(datosActualizados.getImagen());

        return productoRepository.save(existente);
    }

    @Transactional
    public void eliminarProducto(Long id) {
        if (!productoRepository.existsById(id)) {
            throw new RuntimeException("Producto no encontrado con ID: " + id);
        }
        productoRepository.deleteById(id);
    }

}
