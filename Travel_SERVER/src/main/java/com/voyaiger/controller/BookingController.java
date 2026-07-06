package com.voyaiger.controller;

import com.voyaiger.dto.ApiResponse;
import com.voyaiger.dto.BookingRequest;
import com.voyaiger.model.Booking;
import com.voyaiger.model.User;
import com.voyaiger.repository.BookingRepository;
import com.voyaiger.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/bookings")
public class BookingController {

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private UserRepository userRepository;

    @PostMapping("/create")
    public ResponseEntity<?> createBooking(@RequestBody BookingRequest request) {
        if (request.getUserId() == null || request.getBookingType() == null || 
            request.getBookingDetails() == null || request.getAmount() == null || 
            request.getPassengerDetails() == null) {
            return ResponseEntity.badRequest().body(new ApiResponse("Missing required fields", null));
        }

        User user = userRepository.findById(request.getUserId()).orElse(null);
        if (user == null) {
            return ResponseEntity.badRequest().body(new ApiResponse("User not found", null));
        }

        String bookingId = "VYG" + System.currentTimeMillis() + ((int) (Math.random() * 1000));

        Booking booking = new Booking();
        booking.setUser(user);
        booking.setBookingType(request.getBookingType());
        booking.setBookingDetails(request.getBookingDetails());
        booking.setAmount(request.getAmount());
        booking.setPassengerDetails(request.getPassengerDetails());
        booking.setBookingId(bookingId);
        
        if (request.getPaymentId() != null) booking.setPaymentId(request.getPaymentId());
        if (request.getInvoiceId() != null) booking.setInvoiceId(request.getInvoiceId());
        booking.setStatus("confirmed");
        booking.setCreatedAt(LocalDateTime.now());
        booking.setUpdatedAt(LocalDateTime.now());

        Booking saved = bookingRepository.save(booking);
        return ResponseEntity.status(201).body(new ApiResponse("Booking successful!", saved));
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<?> getUserBookings(@PathVariable Long userId) {
        User user = userRepository.findById(userId).orElse(null);
        if (user == null) {
            return ResponseEntity.badRequest().body(new ApiResponse("User not found", null));
        }
        List<Booking> bookings = bookingRepository.findByUser(user);
        return ResponseEntity.ok(bookings);
    }

    @GetMapping("/all")
    public ResponseEntity<?> getAllBookings() {
        List<Booking> bookings = bookingRepository.findAll();
        return ResponseEntity.ok(bookings);
    }

    @GetMapping("/{bookingId}")
    public ResponseEntity<?> getBookingById(@PathVariable String bookingId) {
        Booking booking = bookingRepository.findByBookingId(bookingId);
        if (booking == null) {
            return ResponseEntity.badRequest().body(new ApiResponse("Booking not found", null));
        }
        return ResponseEntity.ok(booking);
    }

    @PatchMapping("/cancel/{bookingId}")
    public ResponseEntity<?> cancelBooking(@PathVariable String bookingId) {
        Booking booking = bookingRepository.findByBookingId(bookingId);
        if (booking == null) {
            return ResponseEntity.badRequest().body(new ApiResponse("Booking not found", null));
        }
        booking.setStatus("cancelled");
        booking.setUpdatedAt(LocalDateTime.now());
        bookingRepository.save(booking);
        return ResponseEntity.ok(new ApiResponse("Booking cancelled", booking));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteBooking(@PathVariable Long id) {
        if (!bookingRepository.existsById(id)) {
            return ResponseEntity.badRequest().body(new ApiResponse("Booking not found", null));
        }
        bookingRepository.deleteById(id);
        return ResponseEntity.ok(new ApiResponse("Booking deleted", null));
    }
}
