package com.voyaiger.controller;

import com.voyaiger.dto.ApiResponse;
import com.voyaiger.model.Review;
import com.voyaiger.model.User;
import com.voyaiger.repository.ReviewRepository;
import com.voyaiger.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/reviews")
public class ReviewController {

    @Autowired
    private ReviewRepository reviewRepository;

    @Autowired
    private UserRepository userRepository;

    @PostMapping("/create")
    public ResponseEntity<?> createReview(@RequestBody Review review) {
        if (review.getUser() == null || review.getRating() == null || review.getTargetName() == null) {
            return ResponseEntity.badRequest().body(new ApiResponse("Missing required fields", null));
        }
        User user = userRepository.findById(review.getUser().getId()).orElse(null);
        if (user == null) {
            return ResponseEntity.badRequest().body(new ApiResponse("User not found", null));
        }
        review.setUser(user);
        Review saved = reviewRepository.save(review);
        return ResponseEntity.status(201).body(new ApiResponse("Review submitted successfully", saved));
    }

    @GetMapping("/target/{targetName}")
    public ResponseEntity<?> getReviewsByTarget(@PathVariable String targetName) {
        List<Review> reviews = reviewRepository.findByTargetName(targetName);
        return ResponseEntity.ok(reviews);
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<?> getReviewsByUser(@PathVariable Long userId) {
        User user = userRepository.findById(userId).orElse(null);
        if (user == null) {
            return ResponseEntity.badRequest().body(new ApiResponse("User not found", null));
        }
        List<Review> reviews = reviewRepository.findByUser(user);
        return ResponseEntity.ok(reviews);
    }

    @GetMapping("/all")
    public ResponseEntity<?> getAllReviews() {
        return ResponseEntity.ok(reviewRepository.findAll());
    }
}
