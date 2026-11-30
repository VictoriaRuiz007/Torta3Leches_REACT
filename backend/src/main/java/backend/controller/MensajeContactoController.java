package backend.controller;

import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import backend.model.MensajeContacto;
import backend.service.MensajeContactoService;

import java.util.List;

@RestController
@RequestMapping("/api/contacto")
public class MensajeContactoController {

    @Autowired
    private MensajeContactoService mensajeContactoService;

    // POST /api/contacto (Contacto)
    @PostMapping
    public ResponseEntity<MensajeContacto> enviarMensaje(@Valid @RequestBody MensajeContacto mensaje) {
        MensajeContacto guardado = mensajeContactoService.guardarMensaje(mensaje);
        return ResponseEntity.status(HttpStatus.CREATED).body(guardado);
    }

    // GET /api/contacto
    @GetMapping
    public ResponseEntity<List<MensajeContacto>> listarTodos() {
        return ResponseEntity.ok(mensajeContactoService.listarTodos());
    }

    // DELETE /api/contacto/{id}
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(@PathVariable Long id) {
        mensajeContactoService.eliminarMensaje(id);
        return ResponseEntity.noContent().build();
    }
}
