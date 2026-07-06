package com.voyaiger.model;

import jakarta.persistence.Embeddable;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Embeddable
@Data
@NoArgsConstructor
@AllArgsConstructor
public class BookingDetails {
    private String fromLocation;
    private String toLocation;
    private String date;
    private String time;
    private Integer passengers;
    private Integer guests;
    private Integer days;
    private String name;
    private String operator;
    private String type;
    private String checkin;
    private String checkout;
    private String pickup;
    private String drop;
}
