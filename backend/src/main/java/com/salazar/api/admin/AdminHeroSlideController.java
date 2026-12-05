package com.salazar.api.admin;

import com.salazar.api.negocio.HeroSlideService;
import com.salazar.api.negocio.dto.HeroSlideResponse;
import com.salazar.api.negocio.dto.HeroSlidesRequest;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/admin/hero-slides")
@RequiredArgsConstructor
public class AdminHeroSlideController {
    private final HeroSlideService heroSlideService;

    @GetMapping
    public List<HeroSlideResponse> list() {
        return heroSlideService.list();
    }

    @PutMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public List<HeroSlideResponse> replace(
            @RequestPart("data") HeroSlidesRequest data,
            @RequestPart(value = "small", required = false) List<MultipartFile> small,
            @RequestPart(value = "large", required = false) List<MultipartFile> large) {
        return heroSlideService.replace(data, small, large);
    }
}
