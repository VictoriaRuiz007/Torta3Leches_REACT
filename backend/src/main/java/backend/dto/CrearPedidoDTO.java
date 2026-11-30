package backend.dto;

import java.util.List;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class CrearPedidoDTO {

    private String usuarioRun; // Opcional si compra sin iniciar sesión

    @NotEmpty(message = "El carrito no puede estar vacío")
    @Valid
    private List<ItemPedidoDTO> items;
}
