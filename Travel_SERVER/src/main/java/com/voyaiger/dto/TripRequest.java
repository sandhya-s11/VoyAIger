package com.voyaiger.dto;

import lombok.Data;

@Data
public class TripRequest {
    private Long userId;
    private String destination;
    private Integer days;
    private Double budget;
    private String travelType;
    private Integer travelers;
}
