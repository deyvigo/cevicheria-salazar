package com.salazar.api.reclamos;

import jakarta.persistence.LockModeType;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ComplaintRepository extends JpaRepository<Complaint, Long>, JpaSpecificationExecutor<Complaint> {
    Optional<Complaint> findBySubmissionId(UUID submissionId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select c from Complaint c where c.id = :id")
    Optional<Complaint> findByIdForUpdate(@Param("id") Long id);

    // Atomic per-year counter: concurrent complaints never get the same number
    @Query(
            value = "INSERT INTO complaint_counters (year, last_number) VALUES (:year, 1) "
                    + "ON CONFLICT (year) DO UPDATE SET last_number = complaint_counters.last_number + 1 "
                    + "RETURNING last_number",
            nativeQuery = true)
    int nextNumber(@Param("year") int year);
}
