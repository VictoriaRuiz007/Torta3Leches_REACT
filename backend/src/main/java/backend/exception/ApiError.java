package backend.exception;

import java.time.LocalDateTime;
import java.util.Map;

public class ApiError {

    private LocalDateTime timestamp;
    private int status;
    private String mensaje;
    private Map<String, String> errores;

    public ApiError(int status, String mensaje) {
        this.timestamp = LocalDateTime.now();
        this.status = status;
        this.mensaje = mensaje;
    }

    public ApiError(int status, String mensaje, Map<String, String> errores) {
        this.timestamp = LocalDateTime.now();
        this.status = status;
        this.mensaje = mensaje;
        this.errores = errores;
    }

    public LocalDateTime getTimestamp() {
        return timestamp;
    }

    public int getStatus() {
        return status;
    }

    public String getMensaje() {
        return mensaje;
    }

    public Map<String, String> getErrores() {
        return errores;
    }
}
