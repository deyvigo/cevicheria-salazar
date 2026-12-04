package com.salazar.api.negocio;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import java.time.Instant;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "hero_slides")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class HeroSlide {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Object keys inside the storage bucket, never full URLs
    @Column(name = "small_path", nullable = false, length = 255)
    private String smallPath;

    @Column(name = "large_path", nullable = false, length = 255)
    private String largePath;

    @Column(nullable = false)
    private int position;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    public HeroSlide(String smallPath, String largePath, int position) {
        this.smallPath = smallPath;
        this.largePath = largePath;
        this.position = position;
    }

    public void moveTo(int position) {
        this.position = position;
    }

    @PrePersist
    void onCreate() {
        this.createdAt = Instant.now();
    }
}
