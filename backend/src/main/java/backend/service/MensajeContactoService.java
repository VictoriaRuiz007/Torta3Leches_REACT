package backend.service;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import backend.model.MensajeContacto;
import backend.repository.MensajeContactoRepository;

@Service
public class MensajeContactoService {

    @Autowired
    private MensajeContactoRepository mensajeContactoRepository;

    @Transactional
    public MensajeContacto guardarMensaje(MensajeContacto mensaje) {
        mensaje.setCorreo(mensaje.getCorreo().trim().toLowerCase());
        return mensajeContactoRepository.save(mensaje);
    }

    @Transactional(readOnly = true)
    public List<MensajeContacto> listarTodos() {
        return mensajeContactoRepository.findAll();
    }

    @Transactional
    public void eliminarMensaje(Long id) {
        if (!mensajeContactoRepository.existsById(id)) {
            throw new RuntimeException("Mensaje no encontrado con ID: " + id);
        }
        mensajeContactoRepository.deleteById(id);
    }

}
