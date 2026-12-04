package com.salazar.api.negocio;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import java.lang.reflect.Constructor;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;

class BusinessSettingsServiceTest {
    private final BusinessSettingsRepository repository = mock(BusinessSettingsRepository.class);
    private final BusinessProperties defaults =
            new BusinessProperties(" Salazar SAC ", "20123456789", "Av. Ejemplo 123", "negocio@cevicheria.pe");
    private final BusinessSettingsService service = new BusinessSettingsService(repository, defaults);
    private BusinessSettings settings;

    @BeforeEach
    void loadRow() throws Exception {
        Constructor<BusinessSettings> constructor = BusinessSettings.class.getDeclaredConstructor();
        constructor.setAccessible(true);
        settings = constructor.newInstance();
        ReflectionTestUtils.setField(settings, "id", BusinessSettings.ID);
        ReflectionTestUtils.setField(settings, "about", "Sobre nosotros");
        when(repository.findById(BusinessSettings.ID)).thenReturn(Optional.of(settings));
    }

    @Test
    void untilTheFirstSaveTheLegalDataAndEmailComeFromTheEnvironment() {
        BusinessDetails details = service.current();

        assertThat(details.about()).isEqualTo("Sobre nosotros");
        assertThat(details.legalName()).isEqualTo("Salazar SAC");
        assertThat(details.ruc()).isEqualTo("20123456789");
        assertThat(details.address()).isEqualTo("Av. Ejemplo 123");
        assertThat(details.complaintsEmail()).isEqualTo("negocio@cevicheria.pe");
        assertThat(details.phone()).isNull();
    }

    @Test
    void onceSavedTheEnvironmentNoLongerApplies() {
        service.update(
                new BusinessDetails(null, "Otra SAC", "20999999999", "Jr. Nuevo 1", "987654321", "Lunes a domingo", null),
                5L);

        BusinessDetails details = service.current();

        assertThat(details.legalName()).isEqualTo("Otra SAC");
        assertThat(details.phone()).isEqualTo("987654321");
        assertThat(details.complaintsEmail()).isNull();
        assertThat(details.about()).isNull();
        assertThat(settings.getUpdatedBy()).isEqualTo(5L);
        assertThat(settings.getUpdatedAt()).isNotNull();
    }

    @Test
    void blankEnvironmentValuesCountAsMissing() {
        BusinessSettingsService withBlanks =
                new BusinessSettingsService(repository, new BusinessProperties("  ", "", null, " "));

        BusinessDetails details = withBlanks.current();

        assertThat(details.legalName()).isNull();
        assertThat(details.ruc()).isNull();
        assertThat(details.complaintsEmail()).isNull();
    }
}
