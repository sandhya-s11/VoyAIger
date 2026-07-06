package com.voyaiger.controller;

import com.voyaiger.dto.ApiResponse;
import com.voyaiger.model.Destination;
import com.voyaiger.repository.DestinationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/destinations")
@CrossOrigin(origins = "*")
public class DestinationController {

    @Autowired
    private DestinationRepository destinationRepository;

    @GetMapping
    public ResponseEntity<?> getAllDestinations() {
        List<Destination> destinations = destinationRepository.findAll();
        return ResponseEntity.ok(destinations);
    }

    @GetMapping("/popular")
    public ResponseEntity<?> getPopularDestinations() {
        List<Destination> popular = destinationRepository.findByPopularTrue();
        return ResponseEntity.ok(popular);
    }

    @GetMapping("/category/{category}")
    public ResponseEntity<?> getByCategory(@PathVariable String category) {
        List<Destination> destinations = destinationRepository.findByCategory(category);
        return ResponseEntity.ok(destinations);
    }

    @GetMapping("/search")
    public ResponseEntity<?> searchDestinations(@RequestParam String q) {
        List<Destination> results = destinationRepository.searchByNameOrCountry(q);
        return ResponseEntity.ok(results);
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getDestination(@PathVariable Long id) {
        return destinationRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<?> createDestination(@RequestBody Destination destination) {
        Destination saved = destinationRepository.save(destination);
        return ResponseEntity.status(201).body(new ApiResponse("Destination created", saved));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteDestination(@PathVariable Long id) {
        if (!destinationRepository.existsById(id)) {
            return ResponseEntity.badRequest().body(new ApiResponse("Destination not found", null));
        }
        destinationRepository.deleteById(id);
        return ResponseEntity.ok(new ApiResponse("Destination deleted", null));
    }
}
