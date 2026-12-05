package com.salazar.api.reclamos;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.timeout;
import static org.mockito.Mockito.verify;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.salazar.api.TestcontainersConfiguration;
import com.salazar.api.WithTestSecrets;
import com.salazar.api.auth.dto.RegisterRequest;
import com.salazar.api.common.mail.ComplaintMail;
import com.salazar.api.common.mail.MailService;
import jakarta.servlet.http.Cookie;
import java.util.LinkedHashMap;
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
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.ResultActions;

@SpringBootTest
@AutoConfigureMockMvc
@Import(TestcontainersConfiguration.class)
@WithTestSecrets
@TestPropertySource(properties = "app.business.complaints-email=negocio@cevicheria.pe")
class ComplaintControllerIT {
    private static final String CODE = "HR-\\d{4}-\\d{6}";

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

    private Map<String, Object> body() {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("type", "RECLAMO");
        body.put("firstName", "María");
        body.put("lastName", "Quispe");
        body.put("documentType", "DNI");
        body.put("documentNumber", "12345678");
        body.put("phone", "987654321");
        body.put("email", "Maria@Correo.com");
        body.put("minor", false);
        body.put("goodDescription", "Ceviche clásico");
        body.put("claimedAmount", 32.5);
        body.put("detail", "Llegó frío.\nY tarde.");
        body.put("request", "Que me devuelvan el dinero.");
        body.put("declaration", true);
        body.put("submissionId", UUID.randomUUID().toString());
        return body;
    }

    private ResultActions submit(Map<String, Object> body, String ip, Cookie access) throws Exception {
        var request = post("/api/complaints")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(body))
                .with(r -> {
                    r.setRemoteAddr(ip);
                    return r;
                });
        if (access != null) {
            request.cookie(access);
        }
        return mockMvc.perform(request);
    }

    private ResultActions submit(Map<String, Object> body) throws Exception {
        return submit(body, "10.1." + (int) (Math.random() * 250) + "." + (int) (Math.random() * 250), null);
    }

    private int count() {
        return jdbcTemplate.queryForObject("SELECT count(*) FROM complaints", Integer.class);
    }

    @Test
    void anyoneCanFileASheetAndGetsItsCodeAndData() throws Exception {
        submit(body())
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.code").value(org.hamcrest.Matchers.matchesPattern(CODE)))
                .andExpect(jsonPath("$.email").value("maria@correo.com"))
                .andExpect(jsonPath("$.type").value("RECLAMO"))
                .andExpect(jsonPath("$.createdAt").exists());

        assertThat(count()).isEqualTo(1);
        assertThat(jdbcTemplate.queryForObject("SELECT user_id FROM complaints", Long.class)).isNull();
    }

    @Test
    void theConsumerGetsACopyAndTheBusinessANotice() throws Exception {
        submit(body()).andExpect(status().isCreated());

        ArgumentCaptor<ComplaintMail> copy = ArgumentCaptor.forClass(ComplaintMail.class);
        verify(mailService, timeout(5000)).sendComplaintCopyEmail(copy.capture());
        assertThat(copy.getValue().to()).isEqualTo("maria@correo.com");
        assertThat(copy.getValue().typeLabel()).isEqualTo("Reclamo");
        assertThat(copy.getValue().claimedAmount()).isEqualTo("S/ 32.50");
        verify(mailService, timeout(5000)).sendComplaintNoticeEmail(eq("negocio@cevicheria.pe"), any(ComplaintMail.class));
    }

    @Test
    void sheetNumbersFollowEachOtherWithoutRepeating() throws Exception {
        String first = codeOf(submit(body()).andExpect(status().isCreated()).andReturn());
        String second = codeOf(submit(body()).andExpect(status().isCreated()).andReturn());

        assertThat(Integer.parseInt(second.substring(8))).isEqualTo(Integer.parseInt(first.substring(8)) + 1);
        assertThat(second.substring(0, 8)).isEqualTo(first.substring(0, 8));
    }

    @Test
    void sendingTheSameSubmissionTwiceStoresOneSheet() throws Exception {
        Map<String, Object> body = body();

        String first = codeOf(submit(body).andExpect(status().isCreated()).andReturn());
        String second = codeOf(submit(body).andExpect(status().isCreated()).andReturn());

        assertThat(second).isEqualTo(first);
        assertThat(count()).isEqualTo(1);
    }

    @Test
    void aSignedInCustomerKeepsTheirAccountReference() throws Exception {
        String email = "reclamo-" + UUID.randomUUID() + "@correo.com";
        String phone = "9" + String.format("%08d", Math.abs(UUID.randomUUID().getLeastSignificantBits()) % 100_000_000);
        MvcResult registered = mockMvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new RegisterRequest(email, "clave1234", "María", "Quispe", phone))))
                .andExpect(status().isCreated())
                .andReturn();

        submit(body(), "10.2.0.1", registered.getResponse().getCookie("access_token")).andExpect(status().isCreated());

        assertThat(jdbcTemplate.queryForObject("SELECT user_id FROM complaints", Long.class)).isNotNull();
        jdbcTemplate.update("DELETE FROM complaints");
    }

    @Test
    void aMinorMustGiveTheirGuardian() throws Exception {
        Map<String, Object> body = body();
        body.put("minor", true);

        submit(body).andExpect(status().isBadRequest()).andExpect(jsonPath("$.fieldErrors[0].field").value("guardianName"));

        body.put("guardianName", "Rosa Quispe");
        submit(body).andExpect(status().isBadRequest()).andExpect(jsonPath("$.fieldErrors[0].field").value("guardianDocumentNumber"));

        body.put("guardianDocumentNumber", "87654321");
        submit(body).andExpect(status().isCreated());
        assertThat(jdbcTemplate.queryForObject("SELECT guardian_name FROM complaints", String.class)).isEqualTo("Rosa Quispe");
    }

    @Test
    void aGuardianIsIgnoredWhenTheConsumerIsNotAMinor() throws Exception {
        Map<String, Object> body = body();
        body.put("guardianName", "Rosa Quispe");
        body.put("guardianDocumentNumber", "87654321");

        submit(body).andExpect(status().isCreated());

        assertThat(jdbcTemplate.queryForObject("SELECT guardian_name FROM complaints", String.class)).isNull();
    }

    @Test
    void invalidDataIsRejectedWithTheFieldAndNothingIsStored() throws Exception {
        Map<String, Object> badDni = body();
        badDni.put("documentNumber", "123");
        submit(badDni).andExpect(status().isBadRequest()).andExpect(jsonPath("$.fieldErrors[0].field").value("documentNumber"));

        Map<String, Object> noDeclaration = body();
        noDeclaration.put("declaration", false);
        submit(noDeclaration).andExpect(status().isBadRequest()).andExpect(jsonPath("$.fieldErrors[0].field").value("declaration"));

        Map<String, Object> noEmail = body();
        noEmail.remove("email");
        submit(noEmail).andExpect(status().isBadRequest()).andExpect(jsonPath("$.fieldErrors[0].field").value("email"));

        Map<String, Object> tooLong = body();
        tooLong.put("detail", "x".repeat(2001));
        submit(tooLong).andExpect(status().isBadRequest()).andExpect(jsonPath("$.fieldErrors[0].field").value("detail"));

        assertThat(count()).isZero();
        verify(mailService, never()).sendComplaintCopyEmail(any());
    }

    @Test
    void anUnknownOrderCodeDoesNotFailTheSheet() throws Exception {
        Map<String, Object> body = body();
        body.put("orderCode", "SAL-999999");

        submit(body).andExpect(status().isCreated()).andExpect(jsonPath("$.orderCode").value("SAL-999999"));
    }

    @Test
    void theHoneypotLooksLikeASuccessButStoresNothing() throws Exception {
        Map<String, Object> body = body();
        body.put("website", "http://spam.example");

        submit(body).andExpect(status().isCreated());

        assertThat(count()).isZero();
        verify(mailService, never()).sendComplaintCopyEmail(any());
    }

    @Test
    void theSixthSheetFromTheSameAddressInAnHourIsRefused() throws Exception {
        String ip = "10.3." + (int) (Math.random() * 250) + "." + (int) (Math.random() * 250);
        for (int i = 0; i < 5; i++) {
            submit(body(), ip, null).andExpect(status().isCreated());
        }

        submit(body(), ip, null).andExpect(status().isTooManyRequests());

        assertThat(count()).isEqualTo(5);
    }

    private String codeOf(MvcResult result) throws Exception {
        JsonNode json = objectMapper.readTree(result.getResponse().getContentAsString());
        return json.get("code").asText();
    }
}
