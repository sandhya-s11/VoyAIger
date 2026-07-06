package com.voyaiger.config;

import com.voyaiger.model.Destination;
import com.voyaiger.model.User;
import com.voyaiger.repository.DestinationRepository;
import com.voyaiger.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class DataInitializer implements CommandLineRunner {

    @Autowired
    private DestinationRepository destinationRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        // Seed admin user if not exists
        if (userRepository.findByEmail("admin@voyaiger.com").isEmpty()) {
            User admin = new User();
            admin.setName("Admin");
            admin.setEmail("admin@voyaiger.com");
            admin.setPassword(passwordEncoder.encode("admin123"));
            admin.setRole("admin");
            userRepository.save(admin);
            System.out.println("✅ Admin user seeded: admin@voyaiger.com / admin123");
        }

        // Seed demo user if not exists
        if (userRepository.findByEmail("user@voyaiger.com").isEmpty()) {
            User demo = new User();
            demo.setName("Demo User");
            demo.setEmail("user@voyaiger.com");
            demo.setPassword(passwordEncoder.encode("user123"));
            demo.setRole("user");
            userRepository.save(demo);
            System.out.println("✅ Demo user seeded: user@voyaiger.com / user123");
        }

        // Seed destinations if empty
        if (destinationRepository.count() == 0) {
            List<Destination> destinations = List.of(
                createDest("Goa", "India", "Sun-kissed beaches, vibrant nightlife, and Portuguese heritage make Goa India's ultimate coastal paradise.", "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=600", 4.5, 5000.0, 25000.0, true, "beach", "Oct-Mar"),
                createDest("Manali", "India", "Snow-capped peaks, lush valleys, and adventure sports in the heart of Himachal Pradesh.", "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=600", 4.6, 8000.0, 30000.0, true, "mountain", "Mar-Jun, Oct-Feb"),
                createDest("Jaipur", "India", "The Pink City — majestic forts, royal palaces, and rich Rajasthani culture.", "https://images.unsplash.com/photo-1477587458883-47145ed94245?w=600", 4.4, 6000.0, 20000.0, true, "heritage", "Oct-Mar"),
                createDest("Kerala", "India", "God's Own Country — serene backwaters, lush tea plantations, and Ayurvedic wellness.", "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=600", 4.7, 10000.0, 35000.0, true, "beach", "Sep-Mar"),
                createDest("Rishikesh", "India", "The Yoga Capital — adventure rafting, spiritual temples, and Himalayan scenery.", "https://images.unsplash.com/photo-1582510003544-4d00b7f74220?w=600", 4.3, 4000.0, 15000.0, false, "adventure", "Sep-Nov, Mar-May"),
                createDest("Dubai", "UAE", "Futuristic skyline, luxury shopping, desert safaris, and world-class entertainment.", "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=600", 4.8, 40000.0, 150000.0, true, "city", "Nov-Mar"),
                createDest("Paris", "France", "The City of Love — Eiffel Tower, Louvre Museum, gourmet cuisine, and timeless romance.", "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=600", 4.7, 80000.0, 250000.0, true, "city", "Apr-Jun, Sep-Nov"),
                createDest("Bali", "Indonesia", "Tropical paradise — ancient temples, rice terraces, surf beaches, and vibrant culture.", "https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=600", 4.6, 35000.0, 120000.0, true, "beach", "Apr-Oct"),
                createDest("Singapore", "Singapore", "Garden City — Marina Bay, hawker food, Sentosa Island, and modern marvels.", "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?w=600", 4.5, 45000.0, 130000.0, false, "city", "Year-round"),
                createDest("Maldives", "Maldives", "Crystal-clear waters, luxury overwater villas, and world-class diving.", "https://images.unsplash.com/photo-1514282401047-d79a71a590e8?w=600", 4.9, 80000.0, 300000.0, true, "beach", "Nov-Apr"),
                createDest("Udaipur", "India", "The City of Lakes — floating palaces, romantic boat rides, and royal heritage.", "https://images.unsplash.com/photo-1585128903994-9788298932a4?w=600", 4.5, 7000.0, 25000.0, false, "heritage", "Sep-Mar"),
                createDest("Leh Ladakh", "India", "Breathtaking moonscapes, ancient monasteries, and high-altitude adventure.", "https://images.unsplash.com/photo-1626015365107-aa4c935e4dca?w=600", 4.8, 15000.0, 50000.0, true, "adventure", "Jun-Sep"),
                createDest("Bangkok", "Thailand", "Ornate temples, bustling street markets, vibrant nightlife, and Thai massage.", "https://images.unsplash.com/photo-1508009603885-50cf7c579365?w=600", 4.4, 25000.0, 80000.0, false, "city", "Nov-Feb"),
                createDest("Shimla", "India", "Queen of Hills — colonial charm, Mall Road, and panoramic Himalayan views.", "https://images.unsplash.com/photo-1597074866923-dc0589150458?w=600", 4.3, 5000.0, 18000.0, false, "mountain", "Mar-Jun, Oct-Feb"),
                createDest("Varanasi", "India", "The Spiritual Capital — ancient ghats, Ganga Aarti, and timeless traditions.", "https://images.unsplash.com/photo-1561361513-2d000a50f0dc?w=600", 4.4, 4000.0, 12000.0, false, "heritage", "Oct-Mar")
            );
            destinationRepository.saveAll(destinations);
            System.out.println("✅ " + destinations.size() + " destinations seeded successfully!");
        }
    }

    private Destination createDest(String name, String country, String desc, String img, double rating, double minP, double maxP, boolean popular, String cat, String best) {
        Destination d = new Destination();
        d.setName(name);
        d.setCountry(country);
        d.setDescription(desc);
        d.setImageUrl(img);
        d.setRating(rating);
        d.setMinPrice(minP);
        d.setMaxPrice(maxP);
        d.setPopular(popular);
        d.setCategory(cat);
        d.setBestTime(best);
        return d;
    }
}
