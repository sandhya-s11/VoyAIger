package com.voyaiger.dto;

import com.voyaiger.model.BookingDetails;
import com.voyaiger.model.PassengerDetails;
import lombok.Data;

@Data
public class BookingRequest {
    private Long userId;
    private String bookingType;
    private BookingDetails bookingDetails;
    private Double amount;
    private PassengerDetails passengerDetails;
    private String invoiceId;
    private String paymentId;
}
