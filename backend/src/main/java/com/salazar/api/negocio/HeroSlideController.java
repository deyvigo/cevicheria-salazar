package com.salazar.api.negocio;

import com.salazar.api.negocio.dto.HeroSlideResponse;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/hero-slides")
@RequiredArgsConstructor
public class HeroSlideController {
    private final HeroSlideService heroSlideService;

    @GetMapping
    public List<HeroSlideResponse> list() {
        return heroSlideService.list();
    }
}
