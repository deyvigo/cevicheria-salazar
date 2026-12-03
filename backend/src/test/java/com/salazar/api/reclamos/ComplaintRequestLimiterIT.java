package com.salazar.api.reclamos;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatCode;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.salazar.api.TestcontainersConfiguration;
import com.salazar.api.WithTestSecrets;
import com.salazar.api.common.exception.TooManyAttemptsException;
import java.time.Duration;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.data.redis.core.StringRedisTemplate;

@SpringBootTest
@Import(TestcontainersConfiguration.class)
@WithTestSecrets
class ComplaintRequestLimiterIT {
    @Autowired
    private ComplaintRequestLimiter limiter;

    @Autowired
    private StringRedisTemplate redisTemplate;

    @Test
    void allowsFiveSheetsThenBlocksTheSixth() {
        String ip = "ip-" + UUID.randomUUID();

        for (int i = 0; i < 5; i++) {
            assertThatCode(() -> limiter.checkAndRecord(ip)).doesNotThrowAnyException();
        }

        assertThatThrownBy(() -> limiter.checkAndRecord(ip)).isInstanceOf(TooManyAttemptsException.class);
    }

    @Test
    void eachAddressHasItsOwnCounterThatExpiresAfterAnHour() {
        String ip = "ttl-" + UUID.randomUUID();

        limiter.checkAndRecord(ip);

        assertThat(redisTemplate.getExpire("complaints:requests:" + ip))
                .isBetween(Duration.ofMinutes(59).toSeconds(), Duration.ofHours(1).toSeconds());
        assertThatCode(() -> limiter.checkAndRecord("other-" + UUID.randomUUID())).doesNotThrowAnyException();
    }
}
