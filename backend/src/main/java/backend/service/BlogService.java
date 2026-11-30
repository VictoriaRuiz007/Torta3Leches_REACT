package backend.service;

import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import backend.model.Blog;
import backend.repository.BlogRepository;
import org.springframework.transaction.annotation.Transactional;

@Service 
public class BlogService {
    @Autowired
    private BlogRepository blogRepository;

    @Transactional(readOnly = true)
    public List<Blog> obtenerTodos() {
        return blogRepository.findAll();
    }

    @Transactional(readOnly = true)
    public Optional<Blog> obtenerPorId(Long id) {
        return blogRepository.findById(id);
    }

    @Transactional
    public Blog guardarBlog(Blog blog) {
        return blogRepository.save(blog);
    }

    @Transactional
    public void eliminarBlog(Long id) {
        if (!blogRepository.existsById(id)) {
            throw new RuntimeException("Blog no encontrado con ID: " + id);
        }
        blogRepository.deleteById(id);
    }
}
