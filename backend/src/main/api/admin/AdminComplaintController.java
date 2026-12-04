package com.salazar.api.admin;

import com.salazar.api.admin.dto.AdminComplaintDetail;
import com.salazar.api.admin.dto.AdminComplaintRow;
import com.salazar.api.admin.dto.ComplaintResponseRequest;
import com.salazar.api.catalogo.dto.PageResponse;
import com.salazar.api.perfil.AuthenticatedUser;
import com.salazar.api.reclamos.ComplaintType;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/complaints")
@RequiredArgsConstructor
public class AdminComplaintController {
    private final AdminComplaintService complaintService;

    @GetMapping
    public PageResponse<AdminComplaintRow> list(
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "PENDIENTE") AdminComplaintService.StatusFilter status,
            @RequestParam(required = false) ComplaintType type,
            @RequestParam(required = false) String q) {
        return complaintService.list(status, type, q, page);
    }

    @GetMapping("/{id}")
    public AdminComplaintDetail detail(@PathVariable Long id) {
        return complaintService.detail(id);
    }

    @PostMapping("/{id}/response")
    public AdminComplaintDetail respond(
            @PathVariable Long id, @Valid @RequestBody ComplaintResponseRequest request, Authentication authentication) {
        return complaintService.respond(id, request.response(), AuthenticatedUser.id(authentication));
    }
}
