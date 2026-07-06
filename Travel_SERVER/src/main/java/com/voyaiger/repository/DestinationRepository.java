package com.voyaiger.repository;

import com.voyaiger.model.Destination;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DestinationRepository extends JpaRepository<Destination, Long> {
    List<Destination> findByPopularTrue();
    List<Destination> findByCategory(String category);

    @Query("SELECT d FROM Destination d WHERE LOWER(d.name) LIKE LOWER(CONCAT('%', :query, '%')) OR LOWER(d.country) LIKE LOWER(CONCAT('%', :query, '%'))")
    List<Destination> searchByNameOrCountry(String query);
}
