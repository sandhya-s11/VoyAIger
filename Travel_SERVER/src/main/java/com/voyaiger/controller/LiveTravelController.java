package com.voyaiger.controller;

import com.voyaiger.service.LiveTravelService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/travel/live")
public class LiveTravelController {

    @Autowired
    private LiveTravelService liveTravelService;

    @GetMapping("/flights")
    public ResponseEntity<Map<String, Object>> getLiveFlights(
            @RequestParam String origin,
            @RequestParam String destination,
            @RequestParam(required = false, defaultValue = "today") String date) {
        
        // Simulating the Amadeus GDS format
        Map<String, Object> liveData = liveTravelService.fetchLiveFlights(origin, destination, date);
        return ResponseEntity.ok(liveData);
    }

    @GetMapping("/hotels")
    public ResponseEntity<Map<String, Object>> getLiveHotels(
            @RequestParam String city) {
        
        Map<String, Object> liveData = liveTravelService.fetchLiveHotels(city);
        return ResponseEntity.ok(liveData);
    }
}
