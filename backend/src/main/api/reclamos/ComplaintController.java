package com.salazar.api.reclamos;

import com.salazar.api.reclamos.dto.ComplaintResponse;
import com.salazar.api.reclamos.dto.CreateComplaintRequest;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/complaints")
@RequiredArgsConstructor
public class ComplaintController {
    private final ComplaintService complaintService;

    // Public: anyone may file a sheet; a signed-in customer's id is only kept for reference
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ComplaintResponse create(
            @Valid @RequestBody CreateComplaintRequest request, Authentication authentication, HttpServletRequest http) {
        Long userId = authentication != null && authentication.getPrincipal() instanceof Long id ? id : null;
        return complaintService.create(request, userId, http.getRemoteAddr());
    }
}
