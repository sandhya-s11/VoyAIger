package com.voyaiger.controller;

import com.voyaiger.dto.ApiResponse;
import com.voyaiger.dto.TripRequest;
import com.voyaiger.model.Trip;
import com.voyaiger.model.TripItineraryItem;
import com.voyaiger.model.User;
import com.voyaiger.repository.TripRepository;
import com.voyaiger.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.*;

@RestController
@RequestMapping("/api/trips")
@CrossOrigin(origins = "*")
public class TripController {

    @Autowired
    private TripRepository tripRepository;

    @Autowired
    private UserRepository userRepository;

    private static final Map<String, List<String>> DESTINATION_ACTIVITIES = new HashMap<>() {{
        put("goa", List.of(
            "Visit Basilica of Bom Jesus & Se Cathedral | Explore Old Goa's Portuguese heritage",
            "Beach hopping — Baga, Calangute, Anjuna | Water sports & parasailing",
            "Dudhsagar Falls day trip | Spice plantation tour with lunch",
            "Explore Panjim's Latin Quarter (Fontainhas) | Casino night at Mandovi River",
            "South Goa beaches — Palolem, Agonda | Sunset kayaking",
            "Chapora Fort visit | Flea market shopping at Anjuna | Thalassa dinner"
        ));
        put("manali", List.of(
            "Arrive & check in | Explore Mall Road & Tibetan Monastery",
            "Solang Valley — paragliding, zorbing & skiing | Hot springs at Vashisht",
            "Rohtang Pass day trip — snow activities & panoramic views",
            "Kullu rafting on Beas River | Great Himalayan National Park trek",
            "Naggar Castle & Roerich Art Gallery | Old Manali cafes & live music",
            "Hadimba Temple | Jogini Falls trek | Shopping for Kullu shawls"
        ));
        put("jaipur", List.of(
            "Amber Fort & elephant ride | Jaigarh Fort cannon tour",
            "City Palace & Jantar Mantar observatory | Hawa Mahal photo stop",
            "Albert Hall Museum | Nahargarh Fort sunset | Chokhi Dhani dinner",
            "Jal Mahal lake visit | Birla Mandir | Bapu Bazaar shopping",
            "Jaipur cooking class — Rajasthani cuisine | Block printing workshop",
            "Day trip to Ajmer & Pushkar | Camel ride in outskirts"
        ));
        put("kerala", List.of(
            "Arrive in Kochi | Fort Kochi walk — Chinese fishing nets, St. Francis Church",
            "Alleppey houseboat cruise through backwaters | Kerala Sadhya lunch",
            "Munnar tea plantations | Eravikulam National Park & Neelakurinji viewpoint",
            "Thekkady — Periyar Wildlife Sanctuary boat safari | Spice garden tour",
            "Kovalam/Varkala beach day | Lighthouse & cliff cafes",
            "Ayurvedic spa & wellness retreat | Kathakali dance performance"
        ));
        put("dubai", List.of(
            "Arrive & check in | Dubai Mall & Burj Khalifa observation deck at sunset",
            "Desert safari — dune bashing, camel ride, BBQ dinner & belly dance show",
            "Dubai Marina yacht cruise | JBR beach & Walk | Atlantis Aquaventure Park",
            "Old Dubai — Gold Souk, Spice Souk, Abra ride on Dubai Creek | Al Fahidi district",
            "Palm Jumeirah tour | Ain Dubai Ferris wheel | La Mer beach district",
            "Abu Dhabi day trip — Sheikh Zayed Mosque, Louvre Abu Dhabi, Yas Island"
        ));
        put("paris", List.of(
            "Arrive & settle in | Evening Eiffel Tower visit with sparkling lights show",
            "Louvre Museum masterpieces | Tuileries Garden walk | Seine River evening cruise",
            "Montmartre — Sacré-Cœur, Place du Tertre artists | Moulin Rouge show",
            "Versailles Palace & Gardens day trip | Marie Antoinette's hamlet",
            "Champs-Élysées shopping | Arc de Triomphe climb | Parisian café culture",
            "Le Marais district | Notre-Dame area | Latin Quarter & Shakespeare and Company"
        ));
        put("bali", List.of(
            "Arrive in Denpasar | Seminyak beach sunset | Potato Head beach club",
            "Ubud — Tegallalang rice terraces, Monkey Forest, art galleries",
            "Mount Batur sunrise trek | Tirta Empul holy water temple",
            "Uluwatu Temple & Kecak fire dance at sunset | Nusa Dua beach",
            "Nusa Penida day trip — Kelingking Beach, Angel's Billabong, Crystal Bay",
            "Balinese cooking class | Spa & wellness | Tanah Lot temple sunset"
        ));
    }};

    private List<TripItineraryItem> generateItinerary(String destination, int days) {
        String key = destination.toLowerCase().trim();
        List<String> activities = DESTINATION_ACTIVITIES.getOrDefault(key, null);

        List<TripItineraryItem> itinerary = new ArrayList<>();
        if (activities != null) {
            for (int i = 0; i < days; i++) {
                itinerary.add(new TripItineraryItem("Day " + (i + 1), activities.get(i % activities.size())));
            }
        } else {
            List<String> generic = List.of(
                "Arrive & explore local area | Visit iconic landmarks & museums | Welcome dinner",
                "Cultural heritage tour — temples, forts, or monuments | Local cuisine tasting",
                "Adventure activities — trekking, water sports, or cycling | Scenic viewpoints",
                "Shopping at local markets & bazaars | Cooking class or cultural workshop",
                "Nature exploration — parks, gardens, or wildlife sanctuary | Photography tour",
                "Beach/lake day or mountain excursion | Sunset viewing | Nightlife exploration",
                "Day trip to nearby attraction | Souvenir shopping | Farewell dinner"
            );
            for (int i = 0; i < days; i++) {
                itinerary.add(new TripItineraryItem("Day " + (i + 1), generic.get(i % generic.size())));
            }
        }
        return itinerary;
    }

    @PostMapping("/generate")
    public ResponseEntity<?> generateTrip(@RequestBody TripRequest request) {
        if (request.getUserId() == null) {
            return ResponseEntity.badRequest().body(new ApiResponse("User ID is required", null));
        }

        User user = userRepository.findById(request.getUserId()).orElse(null);
        if (user == null) {
            return ResponseEntity.badRequest().body(new ApiResponse("User not found", null));
        }

        var itinerary = generateItinerary(request.getDestination(), request.getDays());
        Trip trip = new Trip();
        trip.setUser(user);
        trip.setDestination(request.getDestination());
        trip.setDays(request.getDays());
        trip.setBudget(request.getBudget());
        trip.setTravelType(request.getTravelType());
        trip.setItinerary(itinerary);
        trip.setCreatedAt(LocalDateTime.now());
        trip.setUpdatedAt(LocalDateTime.now());

        tripRepository.save(trip);
        return ResponseEntity.ok(new ApiResponse("Trip generated successfully", trip));
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<?> getUserTrips(@PathVariable Long userId) {
        User user = userRepository.findById(userId).orElse(null);
        if (user == null) {
            return ResponseEntity.badRequest().body(new ApiResponse("User not found", null));
        }
        List<Trip> trips = tripRepository.findByUser(user);
        return ResponseEntity.ok(trips);
    }

    @GetMapping("/all")
    public ResponseEntity<?> getAllTrips() {
        return ResponseEntity.ok(tripRepository.findAll());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteTrip(@PathVariable Long id) {
        if (!tripRepository.existsById(id)) {
            return ResponseEntity.badRequest().body(new ApiResponse("Trip not found", null));
        }
        tripRepository.deleteById(id);
        return ResponseEntity.ok(new ApiResponse("Trip deleted", null));
    }
}
