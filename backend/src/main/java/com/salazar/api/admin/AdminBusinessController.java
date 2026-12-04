package com.salazar.api.admin;

import com.salazar.api.admin.dto.AdminBusinessResponse;
import com.salazar.api.admin.dto.BusinessSettingsRequest;
import com.salazar.api.negocio.BusinessSettingsService;
import com.salazar.api.perfil.AuthenticatedUser;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/business")
@RequiredArgsConstructor
public class AdminBusinessController {
    private final BusinessSettingsService settingsService;

    @GetMapping
    public AdminBusinessResponse get() {
        return AdminBusinessResponse.from(settingsService.current());
    }

    @PutMapping
    public AdminBusinessResponse update(
            @Valid @RequestBody BusinessSettingsRequest request, Authentication authentication) {
        return AdminBusinessResponse.from(
                settingsService.update(request.toDetails(), AuthenticatedUser.id(authentication)));
    }
}
