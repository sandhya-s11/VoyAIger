package com.voyaiger.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "destinations")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Destination {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false)
    private String country;

    @Column(columnDefinition = "TEXT")
    private String description;

    private String imageUrl;

    private Double rating;

    private Double minPrice;

    private Double maxPrice;

    private Boolean popular = false;

    private String category; // "beach", "mountain", "city", "heritage", "adventure"

    private String bestTime; // "Oct-Mar", "Jun-Sep", etc.
}
