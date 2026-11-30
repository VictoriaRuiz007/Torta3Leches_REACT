package backend.controller;

import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import backend.model.Blog;
import backend.service.BlogService;

import java.util.List;

@RestController
@RequestMapping("/api/blogs")
public class BlogController {

    @Autowired
    private BlogService blogService;

    // GET /api/blogs
    @GetMapping
    public ResponseEntity<List<Blog>> listarTodos() {
        return ResponseEntity.ok(blogService.obtenerTodos());
    }

    // GET /api/blogs/{id}
    @GetMapping("/{id}")
    public ResponseEntity<Blog> obtenerPorId(@PathVariable Long id) {
        Blog blog = blogService.obtenerPorId(id)
                .orElseThrow(() -> new RuntimeException("Blog no encontrado con ID: " + id));
        return ResponseEntity.ok(blog);
    }

    // POST /api/blogs
    @PostMapping
    public ResponseEntity<Blog> crear(@Valid @RequestBody Blog blog) {
        return ResponseEntity.status(HttpStatus.CREATED).body(blogService.guardarBlog(blog));
    }

    // DELETE /api/blogs/{id}
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(@PathVariable Long id) {
        blogService.eliminarBlog(id);
        return ResponseEntity.noContent().build();
    }
}
