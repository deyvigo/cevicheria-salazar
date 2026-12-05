package com.salazar.api.reclamos;

import static org.assertj.core.api.Assertions.assertThat;

import com.salazar.api.TestcontainersConfiguration;
import com.salazar.api.WithTestSecrets;
import com.salazar.api.common.mail.MailService;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URI;
import java.nio.charset.StandardCharsets;
import java.util.UUID;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.context.annotation.Import;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.bean.override.mockito.MockitoBean;

// A real server: MockMvc skips the servlet container, which is where X-Forwarded-For is applied
// HttpURLConnection on purpose: see AdminOrderStreamIT
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@Import(TestcontainersConfiguration.class)
@WithTestSecrets
class ComplaintClientIpIT {
    @LocalServerPort
    private int port;

    @Autowired
    private StringRedisTemplate redisTemplate;

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @MockitoBean
    private MailService mailService;

    @AfterEach
    void clean() {
        jdbcTemplate.update("DELETE FROM complaints");
    }

    @Test
    void theLimitCountsTheAddressThatArrivesInXForwardedForNotTheProxy() throws Exception {
        String clientIp = "203.0.113." + (int) (Math.random() * 250);
        redisTemplate.delete("complaints:requests:" + clientIp);
        redisTemplate.delete("complaints:requests:127.0.0.1");

        int status = post(clientIp);

        assertThat(status).isEqualTo(201);
        assertThat(redisTemplate.opsForValue().get("complaints:requests:" + clientIp)).isEqualTo("1");
        assertThat(redisTemplate.hasKey("complaints:requests:127.0.0.1")).isFalse();
    }

    private int post(String forwardedFor) throws Exception {
        String json = """
                {"type":"QUEJA","firstName":"Ana","lastName":"Pérez","documentType":"DNI","documentNumber":"12345678",
                "phone":"987654321","email":"ana@correo.com","minor":false,"goodDescription":"Atención",
                "detail":"Demora","request":"Disculpas","declaration":true,"submissionId":"%s"}"""
                .formatted(UUID.randomUUID());
        HttpURLConnection connection = (HttpURLConnection) URI.create("http://localhost:" + port + "/api/complaints")
                .toURL()
                .openConnection();
        connection.setRequestMethod("POST");
        connection.setDoOutput(true);
        connection.setRequestProperty("Content-Type", "application/json");
        connection.setRequestProperty("X-Forwarded-For", forwardedFor);
        try (OutputStream out = connection.getOutputStream()) {
            out.write(json.getBytes(StandardCharsets.UTF_8));
        }
        return connection.getResponseCode();
    }
}
