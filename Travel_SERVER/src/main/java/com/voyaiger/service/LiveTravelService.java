package com.voyaiger.service;

import org.springframework.stereotype.Service;
import java.util.*;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

@Service
public class LiveTravelService {

    private final Random random = new Random();
    private final List<String> AT_AIRLINES = Arrays.asList("IndiGo", "Air India", "Vistara", "SpiceJet", "Akasa Air", "Emirates");

    public Map<String, Object> fetchLiveFlights(String origin, String destination, String date) {
        // Simulate real-time API latency
        try { Thread.sleep(800 + random.nextInt(1000)); } catch (InterruptedException e) {}

        List<Map<String, Object>> flights = new ArrayList<>();
        int count = 4 + random.nextInt(6); // Generate 4-9 random live flights

        double basePrice = calculateBasePrice(origin, destination);

        DateTimeFormatter timeFormatter = DateTimeFormatter.ofPattern("HH:mm");
        LocalDateTime now = LocalDateTime.now().withHour(6).withMinute(0); // baseline morning

        for (int i = 0; i < count; i++) {
            Map<String, Object> flight = new HashMap<>();
            String airline = AT_AIRLINES.get(random.nextInt(AT_AIRLINES.size()));
            
            flight.put("id", UUID.randomUUID().toString().substring(0, 8));
            flight.put("airline", airline);
            flight.put("flightNumber", airline.substring(0, 2).toUpperCase() + "-" + (100 + random.nextInt(900)));
            flight.put("origin", origin);
            flight.put("destination", destination);
            
            // Generate live dynamic times
            LocalDateTime departure = now.plusMinutes(random.nextInt(720)); // Up to +12 hours
            int durationMinutes = 75 + random.nextInt(180); // 1h15m to 4h
            LocalDateTime arrival = departure.plusMinutes(durationMinutes);
            
            flight.put("departureTime", departure.format(timeFormatter));
            flight.put("arrivalTime", arrival.format(timeFormatter));
            flight.put("duration", (durationMinutes / 60) + "h " + (durationMinutes % 60) + "m");
            
            // Dynamic Pricing Algorithm reflecting real-world scarcity
            double scarcityMultiplier = 0.8 + (random.nextDouble() * 0.7); // 0.8 to 1.5
            int realPrice = (int) (basePrice * scarcityMultiplier);
            flight.put("price", realPrice);
            flight.put("currency", "INR");
            
            flight.put("seatsLeft", 1 + random.nextInt(15));
            flight.put("liveStatus", random.nextInt(10) > 8 ? "Delayed" : "On Time");

            flights.add(flight);
        }

        // Sort by departure time
        flights.sort(Comparator.comparing(f -> f.get("departureTime").toString()));

        Map<String, Object> response = new HashMap<>();
        response.put("status", "success");
        response.put("provider", "VoyAIger Live GDS System");
        response.put("timestamp", LocalDateTime.now().toString());
        response.put("totalResults", flights.size());
        response.put("data", flights);

        return response;
    }

    public Map<String, Object> fetchLiveHotels(String city) {
        try { Thread.sleep(900 + random.nextInt(1200)); } catch (InterruptedException e) {}

        List<Map<String, Object>> hotels = new ArrayList<>();
        int count = 5 + random.nextInt(5);

        String[] hotelChains = {"Taj", "Oberoi", "Leela", "Hyatt", "Marriott", "Radisson", "ITC"};
        String[] types = {"Palace", "Resort & Spa", "Regency", "Grand", "Boutique Hotel"};

        for (int i = 0; i < count; i++) {
            Map<String, Object> hotel = new HashMap<>();
            String name = hotelChains[random.nextInt(hotelChains.length)] + " " + types[random.nextInt(types.length)];
            
            hotel.put("id", UUID.randomUUID().toString());
            hotel.put("name", name);
            hotel.put("city", city);
            hotel.put("stars", 3 + random.nextInt(3));
            hotel.put("rating", 3.8 + (random.nextDouble() * 1.2));
            hotel.put("reviews", 100 + random.nextInt(2000));
            
            // Dynamic Pricing
            int basePrice = 5000 + random.nextInt(15000);
            double demandMultiplier = 0.9 + (random.nextDouble() * 0.6);
            hotel.put("price", (int)(basePrice * demandMultiplier));
            
            hotel.put("availableRooms", random.nextInt(10));
            hotel.put("amenities", Arrays.asList("wifi", "pool", "bar", "breakfast").subList(0, 2 + random.nextInt(3)));
            String[] hotelPhotos = {
                "1566073771259-470de1bed810", "1551882547-ff40c4a49ce7", "1520250497591-112791cd6a6d",
                "1542314831-068cd1dbfeeb", "1571896349842-33c89424de2d", "1564501049412-61d2ad2d0e0f"
            };
            hotel.put("image", "https://images.unsplash.com/photo-" + hotelPhotos[random.nextInt(hotelPhotos.length)] + "?w=500&q=80");

            hotels.add(hotel);
        }

        Map<String, Object> response = new HashMap<>();
        response.put("status", "success");
        response.put("provider", "VoyAIger Live Hotel GDS");
        response.put("data", hotels);

        return response;
    }

    private double calculateBasePrice(String origin, String dest) {
        // Very basic heuristic based on string length to simulate distance variance
        int diff = Math.abs(origin.length() - dest.length());
        return 4500.0 + (diff * 500) + random.nextInt(3000);
    }
}
