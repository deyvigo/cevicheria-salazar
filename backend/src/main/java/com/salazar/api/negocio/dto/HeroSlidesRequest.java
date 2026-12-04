package com.salazar.api.negocio.dto;

import java.util.List;

/** The whole carousel in order: each entry keeps a saved slide ({@code id}) or adds a new one ({@code file}). */
public record HeroSlidesRequest(List<Entry> slides) {
    public HeroSlidesRequest {
        slides = slides == null ? List.of() : slides;
    }

    public record Entry(Long id, Integer file) {}
}
