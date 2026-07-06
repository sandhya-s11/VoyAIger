package com.voyaiger.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Entity
@Table(name = "bookings")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Booking {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "user_id", nullable = false)
    @JsonIgnoreProperties({"password", "hibernateLazyInitializer", "handler"})
    private User user;

    @Column(nullable = false)
    private String bookingType;

    @Embedded
    private BookingDetails bookingDetails;

    @Column(nullable = false)
    private Double amount;

    @Column(nullable = false, unique = true)
    private String bookingId;

    @Column(nullable = false)
    private String status = "confirmed";

    private String paymentId;
    
    private String invoiceId;

    @Embedded
    @AttributeOverrides({
            @AttributeOverride(name = "name", column = @Column(name = "passenger_name")),
            @AttributeOverride(name = "email", column = @Column(name = "passenger_email")),
            @AttributeOverride(name = "phone", column = @Column(name = "passenger_phone"))
    })
    private PassengerDetails passengerDetails;

    private LocalDateTime createdAt = LocalDateTime.now();
    private LocalDateTime updatedAt = LocalDateTime.now();
}
