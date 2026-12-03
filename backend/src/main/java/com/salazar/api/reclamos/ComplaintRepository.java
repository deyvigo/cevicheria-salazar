package com.salazar.api.reclamos;

import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ComplaintRepository extends JpaRepository<Complaint, Long> {
    Optional<Complaint> findBySubmissionId(UUID submissionId);

    // Atomic per-year counter: concurrent complaints never get the same number
    @Query(
            value = "INSERT INTO complaint_counters (year, last_number) VALUES (:year, 1) "
                    + "ON CONFLICT (year) DO UPDATE SET last_number = complaint_counters.last_number + 1 "
                    + "RETURNING last_number",
            nativeQuery = true)
    int nextNumber(@Param("year") int year);
}
