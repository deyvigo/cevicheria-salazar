package com.salazar.api.negocio;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "business_settings")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class BusinessSettings {
    public static final short ID = 1;

    @Id
    private Short id;

    @Column(length = 500)
    private String about;

    @Column(name = "legal_name", length = 150)
    private String legalName;

    @Column(length = 11)
    private String ruc;

    @Column(length = 200)
    private String address;

    @Column(length = 30)
    private String phone;

    @Column(length = 200)
    private String hours;

    @Column(name = "complaints_email", length = 254)
    private String complaintsEmail;

    @Column(name = "updated_at")
    private Instant updatedAt;

    @Column(name = "updated_by")
    private Long updatedBy;

    public void update(BusinessDetails details, Long adminId, Instant now) {
        this.about = details.about();
        this.legalName = details.legalName();
        this.ruc = details.ruc();
        this.address = details.address();
        this.phone = details.phone();
        this.hours = details.hours();
        this.complaintsEmail = details.complaintsEmail();
        this.updatedBy = adminId;
        this.updatedAt = now;
    }

    public boolean neverSaved() {
        return updatedAt == null;
    }
}
