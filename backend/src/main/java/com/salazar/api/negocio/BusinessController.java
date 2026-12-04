package com.salazar.api.negocio;

import com.salazar.api.negocio.dto.BusinessInfoResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/business")
@RequiredArgsConstructor
public class BusinessController {
    private final BusinessSettingsService settingsService;

    @GetMapping
    public BusinessInfoResponse info() {
        return BusinessInfoResponse.from(settingsService.current());
    }
}
