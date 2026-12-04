package com.salazar.api.admin;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.salazar.api.TestcontainersConfiguration;
import com.salazar.api.WithTestSecrets;
import com.salazar.api.auth.dto.RegisterRequest;
import jakarta.servlet.http.Cookie;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.ResultActions;

@SpringBootTest
@AutoConfigureMockMvc
@Import(TestcontainersConfiguration.class)
@WithTestSecrets
@TestPropertySource(
        properties = {
            "app.business.legal-name=Salazar Entorno SAC",
            "app.business.ruc=20111111111",
            "app.business.address=Av. Entorno 1",
            "app.business.complaints-email=entorno@cevicheria.pe"
        })
class AdminBusinessControllerIT {
    private static final String URL = "/api/admin/business";

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private JdbcTemplate jdbcTemplate;

    private final ObjectMapper objectMapper = new ObjectMapper();

    // The single row is shared with the other integration tests, which expect it never saved
    @AfterEach
    void resetRow() {
        jdbcTemplate.update(
                "UPDATE business_settings SET legal_name = NULL, ruc = NULL, address = NULL, phone = NULL, hours = NULL,"
                        + " complaints_email = NULL, updated_at = NULL, updated_by = NULL WHERE id = 1");
    }

    private Cookie register(boolean administrator) throws Exception {
        String email = "negocio-" + UUID.randomUUID() + "@correo.com";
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

    private Map<String, String> validBody() {
        Map<String, String> body = new HashMap<>();
        body.put("about", "Ceviches del día");
        body.put("legalName", "  Cevichería Salazar SAC ");
        body.put("ruc", "20123456789");
        body.put("address", "Jr. Pamplona 123");
        body.put("phone", "(01) 800-1234");
        body.put("hours", "Lunes a domingo, 10:00 a 18:00");
        body.put("complaintsEmail", "reclamos@cevicheria.pe");
        return body;
    }

    private ResultActions save(Cookie cookie, Map<String, String> body) throws Exception {
        return mockMvc.perform(put(URL).cookie(cookie)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(body)));
    }

    @Test
    void beforeTheFirstSaveTheEnvironmentValuesAreShown() throws Exception {
        mockMvc.perform(get(URL).cookie(register(true)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.legalName").value("Salazar Entorno SAC"))
                .andExpect(jsonPath("$.complaintsEmail").value("entorno@cevicheria.pe"))
                .andExpect(jsonPath("$.about").isNotEmpty());
    }

    @Test
    void savingUpdatesTheAdminViewAndThePublicOneWithoutTheEmail() throws Exception {
        Cookie admin = register(true);

        save(admin, validBody())
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.legalName").value("Cevichería Salazar SAC"))
                .andExpect(jsonPath("$.complaintsEmail").value("reclamos@cevicheria.pe"));

        mockMvc.perform(get("/api/business"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.about").value("Ceviches del día"))
                .andExpect(jsonPath("$.legalName").value("Cevichería Salazar SAC"))
                .andExpect(jsonPath("$.ruc").value("20123456789"))
                .andExpect(jsonPath("$.phone").value("(01) 800-1234"))
                .andExpect(jsonPath("$.hours").value("Lunes a domingo, 10:00 a 18:00"))
                .andExpect(jsonPath("$.complaintsEmail").doesNotExist());
    }

    @Test
    void optionalFieldsCanBeLeftEmptyAndTheEnvironmentNoLongerApplies() throws Exception {
        Map<String, String> body = validBody();
        body.put("phone", "  ");
        body.put("complaintsEmail", "");

        save(register(true), body)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.phone").isEmpty())
                .andExpect(jsonPath("$.complaintsEmail").isEmpty());
    }

    @Test
    void legalDataIsRequiredAndValidated() throws Exception {
        Map<String, String> body = validBody();
        body.put("legalName", " ");
        body.put("ruc", "2012345678");
        body.put("address", null);
        body.put("complaintsEmail", "no-es-correo");

        save(register(true), body)
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors[?(@.field == 'legalName')].message")
                        .value("La razón social es obligatoria."))
                .andExpect(jsonPath("$.fieldErrors[?(@.field == 'ruc')].message")
                        .value("El RUC debe tener 11 dígitos."))
                .andExpect(jsonPath("$.fieldErrors[?(@.field == 'address')].message")
                        .value("La dirección es obligatoria."))
                .andExpect(jsonPath("$.fieldErrors[?(@.field == 'complaintsEmail')].message")
                        .value("Ingresa un correo válido."));
    }

    @Test
    void aCustomerCannotReadOrChangeTheSettings() throws Exception {
        Cookie customer = register(false);

        mockMvc.perform(get(URL).cookie(customer)).andExpect(status().isForbidden());
        save(customer, validBody()).andExpect(status().isForbidden());
    }

    @Test
    void aVisitorCannotReadTheAdminView() throws Exception {
        mockMvc.perform(get(URL)).andExpect(status().isUnauthorized());
    }
}
