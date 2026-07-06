package com.voyaiger.controller;

import com.voyaiger.dto.ApiResponse;
import com.voyaiger.repository.BookingRepository;
import com.voyaiger.repository.DestinationRepository;
import com.voyaiger.repository.ReviewRepository;
import com.voyaiger.repository.TripRepository;
import com.voyaiger.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins = "*")
public class AdminController {

    @Autowired private UserRepository userRepository;
    @Autowired private BookingRepository bookingRepository;
    @Autowired private TripRepository tripRepository;
    @Autowired private ReviewRepository reviewRepository;
    @Autowired private DestinationRepository destinationRepository;

    @GetMapping("/stats")
    public ResponseEntity<?> getStats() {
        long totalUsers = userRepository.count();
        long totalBookings = bookingRepository.count();
        long totalTrips = tripRepository.count();
        long totalReviews = reviewRepository.count();
        long totalDestinations = destinationRepository.count();

        double totalRevenue = bookingRepository.findAll().stream()
                .filter(b -> "confirmed".equals(b.getStatus()))
                .mapToDouble(b -> b.getAmount() != null ? b.getAmount() : 0.0)
                .sum();

        Map<String, Object> stats = new HashMap<>();
        stats.put("totalUsers", totalUsers);
        stats.put("totalBookings", totalBookings);
        stats.put("totalTrips", totalTrips);
        stats.put("totalReviews", totalReviews);
        stats.put("totalDestinations", totalDestinations);
        stats.put("totalRevenue", totalRevenue);

        return ResponseEntity.ok(stats);
    }

    @GetMapping("/users")
    public ResponseEntity<?> getAllUsers() {
        return ResponseEntity.ok(userRepository.findAll());
    }

    @GetMapping("/bookings")
    public ResponseEntity<?> getAllBookings() {
        return ResponseEntity.ok(bookingRepository.findAll());
    }

    @GetMapping("/trips")
    public ResponseEntity<?> getAllTrips() {
        return ResponseEntity.ok(tripRepository.findAll());
    }

    @GetMapping("/reviews")
    public ResponseEntity<?> getAllReviews() {
        return ResponseEntity.ok(reviewRepository.findAll());
    }

    @GetMapping("/destinations")
    public ResponseEntity<?> getAllDestinations() {
        return ResponseEntity.ok(destinationRepository.findAll());
    }

    @DeleteMapping("/users/{id}")
    public ResponseEntity<?> deleteUser(@PathVariable Long id) {
        if (!userRepository.existsById(id)) {
            return ResponseEntity.badRequest().body(new ApiResponse("User not found", null));
        }
        userRepository.deleteById(id);
        return ResponseEntity.ok(new ApiResponse("User deleted", null));
    }

    @DeleteMapping("/bookings/{id}")
    public ResponseEntity<?> deleteBooking(@PathVariable Long id) {
        if (!bookingRepository.existsById(id)) {
            return ResponseEntity.badRequest().body(new ApiResponse("Booking not found", null));
        }
        bookingRepository.deleteById(id);
        return ResponseEntity.ok(new ApiResponse("Booking deleted", null));
    }

    @DeleteMapping("/reviews/{id}")
    public ResponseEntity<?> deleteReview(@PathVariable Long id) {
        if (!reviewRepository.existsById(id)) {
            return ResponseEntity.badRequest().body(new ApiResponse("Review not found", null));
        }
        reviewRepository.deleteById(id);
        return ResponseEntity.ok(new ApiResponse("Review deleted", null));
    }
}
