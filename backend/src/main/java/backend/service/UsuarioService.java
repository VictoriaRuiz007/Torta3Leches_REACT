package backend.service;

import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import backend.dto.LoginRequestDTO;
import backend.dto.UsuarioResponseDTO;
import backend.model.Usuario;
import backend.repository.UsuarioRepository;
import backend.security.JwtService;

@Service 
public class UsuarioService {
    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired 
    private JwtService jwtService;

    @Transactional(readOnly = true)
    public List<Usuario> listarTodos() {
        return usuarioRepository.findAll();
    }

    @Transactional(readOnly = true)
    public Optional<Usuario> obtenerPorRun(String run) {
        return usuarioRepository.findById(run);
    }

    @Transactional
    public Usuario registrarUsuario(Usuario usuario) {
        String correoNormalizado = usuario.getCorreo().trim().toLowerCase();
        String runNormalizado = usuario.getRun().trim().toUpperCase();

        if (usuarioRepository.existsByRun(runNormalizado)) {
            throw new IllegalArgumentException("Este RUN ya está registrado.");
        }
        if (usuarioRepository.existsByCorreo(correoNormalizado)) {
            throw new IllegalArgumentException("Este correo ya está registrado.");
        }

        usuario.setRun(runNormalizado);
        usuario.setCorreo(correoNormalizado);
        usuario.setPassword(passwordEncoder.encode(usuario.getPassword()));
        if (usuario.getTipoUsuario() == null || usuario.getTipoUsuario().isBlank()) {
            usuario.setTipoUsuario("cliente");
        }

        return usuarioRepository.save(usuario);
    }

    @Transactional(readOnly = true)
    public UsuarioResponseDTO iniciarSesion(LoginRequestDTO loginRequest) {
        String correoBuscado = loginRequest.getCorreo().trim().toLowerCase();

        Usuario usuario = usuarioRepository.findByCorreo(correoBuscado)
                .orElseThrow(() -> new IllegalArgumentException("Usuario no registrado. Regístrate primero."));

       if (!passwordEncoder.matches(loginRequest.getPassword(), usuario.getPassword())) {
            throw new IllegalArgumentException("Contraseña incorrecta.");
        }

        String token = jwtService.generarToken(usuario.getCorreo(), usuario.getTipoUsuario());
        return UsuarioResponseDTO.fromEntity(usuario, token);
    }

    @Transactional
    public Usuario actualizarUsuario(String run, Usuario datosActualizados) {
        Usuario existente = usuarioRepository.findById(run)
                .orElseThrow(() -> new RuntimeException("Usuario no encontrado con RUN: " + run));

        String nuevoCorreo = datosActualizados.getCorreo().trim().toLowerCase();
        Optional<Usuario> usuarioConMismoCorreo = usuarioRepository.findByCorreo(nuevoCorreo);
        if (usuarioConMismoCorreo.isPresent() && !usuarioConMismoCorreo.get().getRun().equals(run)) {
            throw new IllegalArgumentException("Correo ya registrado por otro usuario.");
        }

        existente.setNombre(datosActualizados.getNombre());
        existente.setApellidos(datosActualizados.getApellidos());
        existente.setCorreo(nuevoCorreo);

        // Solo re-encriptar si se envió una nueva contraseña
        if (datosActualizados.getPassword() != null && !datosActualizados.getPassword().isBlank()) {
            existente.setPassword(passwordEncoder.encode(datosActualizados.getPassword()));
        }

        existente.setFechaNacimiento(datosActualizados.getFechaNacimiento());
        existente.setTipoUsuario(datosActualizados.getTipoUsuario());
        existente.setRegion(datosActualizados.getRegion());
        existente.setComuna(datosActualizados.getComuna());
        existente.setDireccion(datosActualizados.getDireccion());

        return usuarioRepository.save(existente);
    }

    @Transactional
    public void eliminarUsuario(String run) {
        if (!usuarioRepository.existsById(run)) {
            throw new RuntimeException("Usuario no encontrado con RUN: " + run);
        }
        usuarioRepository.deleteById(run);
    }
}