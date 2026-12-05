package com.salazar.api.admin;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.salazar.api.TestcontainersConfiguration;
import com.salazar.api.WithTestSecrets;
import com.salazar.api.auth.dto.RegisterRequest;
import com.salazar.api.common.exception.MailDeliveryException;
import com.salazar.api.common.mail.ComplaintResponseMail;
import com.salazar.api.common.mail.MailService;
import jakarta.servlet.http.Cookie;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.ResultActions;

@SpringBootTest
@AutoConfigureMockMvc
@Import(TestcontainersConfiguration.class)
@WithTestSecrets
class AdminComplaintControllerIT {
    private static final String URL = "/api/admin/complaints";

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @MockitoBean
    private MailService mailService;

    private final ObjectMapper objectMapper = new ObjectMapper();

    @AfterEach
    void clean() {
        jdbcTemplate.update("DELETE FROM complaints");
    }

    private Cookie register(boolean administrator) throws Exception {
        String email = "reclamos-" + UUID.randomUUID() + "@correo.com";
        String phone = "9" + String.format("%08d", Math.abs(UUID.randomUUID().getLeastSignificantBits()) % 100_000_000);
        MvcResult result = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(
                                new RegisterRequest(email, "clave1234", "Ana", "Torres", phone))))
                .andExpect(status().isCreated())
                .andReturn();
        if (administrator) {
            jdbcTemplate.update("UPDATE users SET role = 'ADMINISTRADOR' WHERE email = ?", email);
        }
        return result.getResponse().getCookie("access_token");
    }

    private long insert(String code, String type, String firstName, String lastName, String document, String email, int daysAgo) {
        return jdbcTemplate.queryForObject(
                """
                INSERT INTO complaints (code, submission_id, type, first_name, last_name, document_type, document_number,
                    phone, email, good_description, detail, request, created_at)
                VALUES (?, ?, ?, ?, ?, 'DNI', ?, '987654321', ?, 'Ceviche', 'Llegó frío', 'Devolución', now() - make_interval(days => ?))
                RETURNING id""",
                Long.class,
                code,
                UUID.randomUUID(),
                type,
                firstName,
                lastName,
                document,
                email,
                daysAgo);
    }

    private long insert(String code, String type) {
        return insert(code, type, "María", "Quispe", "12345678", "maria@correo.com", 0);
    }

    private ResultActions respond(long id, Cookie admin, String text) throws Exception {
        return mockMvc.perform(post(URL + "/" + id + "/response")
                .cookie(admin)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of("response", text))));
    }

    @Test
    void onlyAdministratorsCanReadOrAnswer() throws Exception {
        long id = insert("HR-2026-000001", "RECLAMO");
        Cookie customer = register(false);

        mockMvc.perform(get(URL)).andExpect(status().isUnauthorized());
        mockMvc.perform(get(URL + "/" + id)).andExpect(status().isUnauthorized());
        mockMvc.perform(post(URL + "/" + id + "/response")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"response\":\"x\"}"))
                .andExpect(status().isUnauthorized());
        mockMvc.perform(get(URL).cookie(customer)).andExpect(status().isForbidden());
        mockMvc.perform(get(URL + "/" + id).cookie(customer)).andExpect(status().isForbidden());
        respond(id, customer, "Hola").andExpect(status().isForbidden());
        verify(mailService, never()).sendComplaintResponseEmail(any());
    }

    @Test
    void theListShowsOnlyPendingSheetsNewestFirstByDefault() throws Exception {
        insert("HR-2026-000001", "RECLAMO", "María", "Quispe", "12345678", "maria@correo.com", 3);
        insert("HR-2026-000002", "QUEJA", "Luis", "Rojas", "87654321", "luis@correo.com", 1);
        long answered = insert("HR-2026-000003", "RECLAMO");
        jdbcTemplate.update(
                "UPDATE complaints SET status = 'RESPONDIDA', response = 'ok', responded_at = now(), responded_by = (SELECT min(id) FROM users) WHERE id = ?",
                answered);
        Cookie admin = register(true);

        mockMvc.perform(get(URL).cookie(admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalItems").value(2))
                .andExpect(jsonPath("$.items[0].code").value("HR-2026-000002"))
                .andExpect(jsonPath("$.items[1].code").value("HR-2026-000001"))
                .andExpect(jsonPath("$.items[0].status").value("PENDIENTE"))
                .andExpect(jsonPath("$.items[0].consumerName").value("Luis Rojas"))
                .andExpect(jsonPath("$.items[0].dueDate").exists());
        mockMvc.perform(get(URL + "?status=RESPONDIDA").cookie(admin))
                .andExpect(jsonPath("$.totalItems").value(1))
                .andExpect(jsonPath("$.items[0].code").value("HR-2026-000003"))
                .andExpect(jsonPath("$.items[0].businessDaysLeft").doesNotExist());
        mockMvc.perform(get(URL + "?status=TODAS").cookie(admin)).andExpect(jsonPath("$.totalItems").value(3));
    }

    @Test
    void theListFiltersByTypeAndSearches() throws Exception {
        insert("HR-2026-000001", "RECLAMO", "María", "Quispe", "12345678", "maria@correo.com", 0);
        insert("HR-2026-000002", "QUEJA", "Luis", "Rojas", "87654321", "luis@gmail.com", 0);
        Cookie admin = register(true);

        mockMvc.perform(get(URL + "?type=QUEJA").cookie(admin))
                .andExpect(jsonPath("$.totalItems").value(1))
                .andExpect(jsonPath("$.items[0].code").value("HR-2026-000002"));
        for (String q : new String[] {"hr-2026-000001", "maría quispe", "QUISPE", "1234", "maria@"}) {
            mockMvc.perform(get(URL).param("q", q).cookie(admin))
                    .andExpect(jsonPath("$.totalItems").value(1))
                    .andExpect(jsonPath("$.items[0].code").value("HR-2026-000001"));
        }
        mockMvc.perform(get(URL).param("q", "50%").cookie(admin)).andExpect(jsonPath("$.totalItems").value(0));
        mockMvc.perform(get(URL).param("q", "zzz").cookie(admin))
                .andExpect(jsonPath("$.items").isEmpty())
                .andExpect(jsonPath("$.totalPages").value(0));
    }

    @Test
    void theListIsPaginatedAndAnOutOfRangePageFallsBackToTheLast() throws Exception {
        for (int i = 1; i <= 16; i++) {
            insert("HR-2026-%06d".formatted(i), "RECLAMO", "Ana", "Pérez", "1111111" + (i % 10), "a%d@correo.com".formatted(i), 0);
        }
        Cookie admin = register(true);

        mockMvc.perform(get(URL).cookie(admin))
                .andExpect(jsonPath("$.items.length()").value(15))
                .andExpect(jsonPath("$.totalPages").value(2));
        mockMvc.perform(get(URL + "?page=99").cookie(admin))
                .andExpect(jsonPath("$.page").value(2))
                .andExpect(jsonPath("$.items.length()").value(1));
    }

    @Test
    void anOldPendingSheetShowsItsDeadlineAsPassed() throws Exception {
        insert("HR-2026-000001", "RECLAMO", "María", "Quispe", "12345678", "maria@correo.com", 60);
        insert("HR-2026-000002", "RECLAMO", "Luis", "Rojas", "87654321", "luis@correo.com", 0);
        Cookie admin = register(true);

        mockMvc.perform(get(URL).cookie(admin))
                .andExpect(jsonPath("$.items[1].code").value("HR-2026-000001"))
                .andExpect(jsonPath("$.items[1].businessDaysLeft").value(org.hamcrest.Matchers.lessThan(0)))
                .andExpect(jsonPath("$.items[0].businessDaysLeft").value(org.hamcrest.Matchers.greaterThanOrEqualTo(14)));
    }

    @Test
    void theDetailShowsTheWholeSheet() throws Exception {
        long id = insert("HR-2026-000001", "RECLAMO");
        Cookie admin = register(true);

        mockMvc.perform(get(URL + "/" + id).cookie(admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value("HR-2026-000001"))
                .andExpect(jsonPath("$.firstName").value("María"))
                .andExpect(jsonPath("$.documentNumber").value("12345678"))
                .andExpect(jsonPath("$.email").value("maria@correo.com"))
                .andExpect(jsonPath("$.detail").value("Llegó frío"))
                .andExpect(jsonPath("$.request").value("Devolución"))
                .andExpect(jsonPath("$.status").value("PENDIENTE"))
                .andExpect(jsonPath("$.response").doesNotExist());
        mockMvc.perform(get(URL + "/999999").cookie(admin)).andExpect(status().isNotFound());
    }

    @Test
    void answeringSendsTheMailAndMarksTheSheetAnswered() throws Exception {
        long id = insert("HR-2026-000001", "QUEJA");
        Cookie admin = register(true);

        respond(id, admin, "  Lamentamos lo ocurrido.\nTe devolvemos el importe.  ")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("RESPONDIDA"))
                .andExpect(jsonPath("$.response").value("Lamentamos lo ocurrido.\nTe devolvemos el importe."))
                .andExpect(jsonPath("$.respondedAt").exists())
                .andExpect(jsonPath("$.respondedBy").value("Ana Torres"))
                .andExpect(jsonPath("$.businessDaysLeft").doesNotExist());

        ArgumentCaptor<ComplaintResponseMail> mail = ArgumentCaptor.forClass(ComplaintResponseMail.class);
        verify(mailService).sendComplaintResponseEmail(mail.capture());
        assertThat(mail.getValue().to()).isEqualTo("maria@correo.com");
        assertThat(mail.getValue().typeLabel()).isEqualTo("Queja");
        assertThat(mail.getValue().response()).isEqualTo("Lamentamos lo ocurrido.\nTe devolvemos el importe.");
        assertThat(jdbcTemplate.queryForObject("SELECT status FROM complaints WHERE id = ?", String.class, id))
                .isEqualTo("RESPONDIDA");
    }

    @Test
    void anEmptyOrTooLongAnswerIsRejected() throws Exception {
        long id = insert("HR-2026-000001", "RECLAMO");
        Cookie admin = register(true);

        respond(id, admin, "   ").andExpect(status().isBadRequest()).andExpect(jsonPath("$.fieldErrors[0].field").value("response"));
        respond(id, admin, "x".repeat(3001)).andExpect(status().isBadRequest());

        verify(mailService, never()).sendComplaintResponseEmail(any());
        assertThat(jdbcTemplate.queryForObject("SELECT status FROM complaints WHERE id = ?", String.class, id))
                .isEqualTo("PENDIENTE");
    }

    @Test
    void anAnsweredSheetCannotBeAnsweredAgain() throws Exception {
        long id = insert("HR-2026-000001", "RECLAMO");
        Cookie admin = register(true);
        respond(id, admin, "Primera respuesta").andExpect(status().isOk());

        respond(id, admin, "Segunda respuesta").andExpect(status().isConflict());

        verify(mailService, times(1)).sendComplaintResponseEmail(any());
        assertThat(jdbcTemplate.queryForObject("SELECT response FROM complaints WHERE id = ?", String.class, id))
                .isEqualTo("Primera respuesta");
    }

    @Test
    void ifTheMailFailsTheSheetStaysPendingAndCanBeRetried() throws Exception {
        long id = insert("HR-2026-000001", "RECLAMO");
        Cookie admin = register(true);
        doThrow(new MailDeliveryException("smtp", new RuntimeException()))
                .doNothing()
                .when(mailService)
                .sendComplaintResponseEmail(any());

        respond(id, admin, "Respuesta").andExpect(status().isBadGateway());
        assertThat(jdbcTemplate.queryForObject("SELECT status FROM complaints WHERE id = ?", String.class, id))
                .isEqualTo("PENDIENTE");
        assertThat(jdbcTemplate.queryForObject("SELECT response FROM complaints WHERE id = ?", String.class, id)).isNull();

        respond(id, admin, "Respuesta").andExpect(status().isOk());
    }

    @Test
    void answeringAMissingSheetIsNotFound() throws Exception {
        respond(999999, register(true), "Hola").andExpect(status().isNotFound());
    }
}
