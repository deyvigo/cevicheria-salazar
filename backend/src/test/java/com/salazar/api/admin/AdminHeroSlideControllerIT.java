package com.salazar.api.admin;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.salazar.api.TestcontainersConfiguration;
import com.salazar.api.WithTestSecrets;
import com.salazar.api.auth.dto.RegisterRequest;
import com.salazar.api.catalogo.ImageStorage;
import com.salazar.api.catalogo.ImageType;
import jakarta.servlet.http.Cookie;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.MockMultipartHttpServletRequestBuilder;

@SpringBootTest
@AutoConfigureMockMvc
@Import(TestcontainersConfiguration.class)
@WithTestSecrets
class AdminHeroSlideControllerIT {
    private static final String URL = "/api/admin/hero-slides";
    private static final byte[] WEBP = {'R', 'I', 'F', 'F', 0, 0, 0, 0, 'W', 'E', 'B', 'P', 1};
    private static final byte[] TEXT = "no es una imagen".getBytes();

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @MockitoBean
    private ImageStorage imageStorage;

    private final ObjectMapper objectMapper = new ObjectMapper();

    @BeforeEach
    void mockStorage() {
        jdbcTemplate.update("DELETE FROM hero_slides");
        when(imageStorage.upload(any(), any(ImageType.class), eq("hero")))
                .thenAnswer(invocation -> "hero/" + UUID.randomUUID() + ".webp");
    }

    // The database is shared with the other integration tests
    @AfterEach
    void removeSlides() {
        jdbcTemplate.update("DELETE FROM hero_slides");
    }

    private Cookie register(boolean administrator) throws Exception {
        String email = "carrusel-" + UUID.randomUUID() + "@correo.com";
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

    private static Map<String, Object> file(int index) {
        return Map.of("file", index);
    }

    private static Map<String, Object> kept(long id) {
        return Map.of("id", id);
    }

    private ResultActions save(Cookie cookie, List<Map<String, Object>> slides, int newFiles, byte[] content)
            throws Exception {
        MockMultipartHttpServletRequestBuilder builder = multipart(HttpMethod.PUT, URL);
        builder.file(new MockMultipartFile(
                "data", "", MediaType.APPLICATION_JSON_VALUE, objectMapper.writeValueAsBytes(Map.of("slides", slides))));
        for (int i = 0; i < newFiles; i++) {
            builder.file(new MockMultipartFile("small", "foto.webp", "image/webp", content));
            builder.file(new MockMultipartFile("large", "foto.webp", "image/webp", content));
        }
        return mockMvc.perform(builder.cookie(cookie));
    }

    private ResultActions save(Cookie cookie, List<Map<String, Object>> slides, int newFiles) throws Exception {
        return save(cookie, slides, newFiles, WEBP);
    }

    private List<Long> ids(MvcResult result) throws Exception {
        List<Long> ids = new ArrayList<>();
        JsonNode slides = objectMapper.readTree(result.getResponse().getContentAsString());
        slides.forEach(slide -> ids.add(slide.get("id").asLong()));
        return ids;
    }

    private List<Long> createThree(Cookie admin) throws Exception {
        return ids(save(admin, List.of(file(0), file(1), file(2)), 3).andExpect(status().isOk()).andReturn());
    }

    @Test
    void addedPhotosAreStoredInBothSizesAndShownToVisitorsInOrder() throws Exception {
        Cookie admin = register(true);

        save(admin, List.of(file(0), file(1)), 2)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[0].smallUrl").value(org.hamcrest.Matchers.containsString("/hero/")))
                .andExpect(jsonPath("$[0].largeUrl").value(org.hamcrest.Matchers.containsString("/hero/")));

        mockMvc.perform(get("/api/hero-slides"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2));
        assertThat(jdbcTemplate.queryForObject("SELECT count(*) FROM hero_slides", Integer.class))
                .isEqualTo(2);
    }

    @Test
    void reorderingRemovingAndAddingIsSavedTogether() throws Exception {
        Cookie admin = register(true);
        List<Long> ids = createThree(admin);
        String removedSmall = jdbcTemplate.queryForObject(
                "SELECT small_path FROM hero_slides WHERE id = ?", String.class, ids.get(1));

        MvcResult result = save(admin, List.of(kept(ids.get(2)), file(0), kept(ids.get(0))), 1)
                .andExpect(status().isOk())
                .andReturn();

        List<Long> saved = ids(result);
        assertThat(saved).hasSize(3);
        assertThat(saved.get(0)).isEqualTo(ids.get(2));
        assertThat(saved.get(2)).isEqualTo(ids.get(0));
        assertThat(saved).doesNotContain(ids.get(1));
        verify(imageStorage).deleteQuietly(removedSmall);
        mockMvc.perform(get("/api/hero-slides")).andExpect(jsonPath("$[0].id").value(ids.get(2)));
    }

    @Test
    void theCarouselKeepsBetweenOneAndEightPhotos() throws Exception {
        Cookie admin = register(true);
        List<Long> ids = createThree(admin);

        save(admin, List.of(), 0)
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors[0].message").value("El carrusel debe tener entre 1 y 8 fotos."));

        List<Map<String, Object>> nine = new ArrayList<>(List.of(kept(ids.get(0)), kept(ids.get(1)), kept(ids.get(2))));
        for (int i = 0; i < 6; i++) nine.add(file(i));
        save(admin, nine, 6).andExpect(status().isBadRequest());

        assertThat(jdbcTemplate.queryForObject("SELECT count(*) FROM hero_slides", Integer.class))
                .isEqualTo(3);
    }

    @Test
    void anInvalidListOrFileChangesNothing() throws Exception {
        Cookie admin = register(true);
        List<Long> ids = createThree(admin);

        save(admin, List.of(kept(ids.get(0)), kept(ids.get(0))), 0)
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors[0].message").value("La lista de fotos no es válida."));
        save(admin, List.of(kept(ids.get(0)), file(0)), 2).andExpect(status().isBadRequest());
        save(admin, List.of(file(0)), 1, TEXT)
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors[0].message").value("Solo JPG, PNG o WebP de hasta 5 MB."));

        mockMvc.perform(get("/api/hero-slides")).andExpect(jsonPath("$.length()").value(3));
        verify(imageStorage, never()).deleteQuietly(anyString());
    }

    @Test
    void aCustomerCannotReadOrChangeTheCarousel() throws Exception {
        Cookie customer = register(false);

        mockMvc.perform(get(URL).cookie(customer)).andExpect(status().isForbidden());
        save(customer, List.of(file(0)), 1).andExpect(status().isForbidden());
    }
}
