package backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import backend.model.Blog;

public interface BlogRepository extends JpaRepository <Blog, Long>{

}
