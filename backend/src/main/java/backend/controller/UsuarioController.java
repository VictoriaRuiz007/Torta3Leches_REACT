package backend.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import backend.dto.LoginRequestDTO;
import backend.dto.UsuarioResponseDTO;
import backend.model.Usuario;
import backend.service.UsuarioService;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/usuarios")
public class UsuarioController {

    @Autowired
    private UsuarioService usuarioService;

    // GET /api/usuarios (AdminUsuarios)
    @GetMapping
    public ResponseEntity<List<UsuarioResponseDTO>> listarTodos() {
        List<UsuarioResponseDTO> lista = usuarioService.listarTodos()
                .stream()
                .map(UsuarioResponseDTO::fromEntity)
                .toList();
        return ResponseEntity.ok(lista);
    }

    // GET /api/usuarios/{run}
    @GetMapping("/{run}")
    public ResponseEntity<UsuarioResponseDTO> obtenerPorRun(@PathVariable String run) {
        Usuario usuario = usuarioService.obtenerPorRun(run)
                .orElseThrow(() -> new RuntimeException("Usuario no encontrado con RUN: " + run));
        return ResponseEntity.ok(UsuarioResponseDTO.fromEntity(usuario));
    }

    // POST /api/usuarios/registro (Registro y AdminUsuarios)
    @PostMapping("/registro")
    public ResponseEntity<UsuarioResponseDTO> registrar(@Valid @RequestBody Usuario usuario) {
        Usuario nuevo = usuarioService.registrarUsuario(usuario);
        return ResponseEntity.status(HttpStatus.CREATED).body(UsuarioResponseDTO.fromEntity(nuevo));
    }

    // POST /api/usuarios/login (IniciarSesion)
    @PostMapping("/login")
    public ResponseEntity<UsuarioResponseDTO> login(@Valid @RequestBody LoginRequestDTO loginRequest) {
        Usuario usuario = usuarioService.iniciarSesion(loginRequest);
        return ResponseEntity.ok(UsuarioResponseDTO.fromEntity(usuario));
    }

    // PUT /api/usuarios/{run} (AdminUsuarios)
    @PutMapping("/{run}")
    public ResponseEntity<UsuarioResponseDTO> actualizar(@PathVariable String run, @Valid @RequestBody Usuario usuario) {
        Usuario actualizado = usuarioService.actualizarUsuario(run, usuario);
        return ResponseEntity.ok(UsuarioResponseDTO.fromEntity(actualizado));
    }

    // DELETE /api/usuarios/{run} (AdminUsuarios)
    @DeleteMapping("/{run}")
    public ResponseEntity<Void> eliminar(@PathVariable String run) {
        usuarioService.eliminarUsuario(run);
        return ResponseEntity.noContent().build();
    }
}
