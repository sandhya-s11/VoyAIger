package com.voyaiger.repository;

import com.voyaiger.model.Review;
import com.voyaiger.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ReviewRepository extends JpaRepository<Review, Long> {
    List<Review> findByUser(User user);
    List<Review> findByTargetType(String targetType);
    List<Review> findByTargetName(String targetName);
}
