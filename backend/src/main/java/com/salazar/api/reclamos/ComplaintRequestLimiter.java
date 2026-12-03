package com.salazar.api.reclamos;

import com.salazar.api.common.exception.TooManyAttemptsException;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@EnableConfigurationProperties(ComplaintProperties.class)
public class ComplaintRequestLimiter {
    private static final String KEY_PREFIX = "complaints:requests:";

    private final StringRedisTemplate redisTemplate;
    private final ComplaintProperties properties;

    public void checkAndRecord(String clientIp) {
        String key = KEY_PREFIX + clientIp;
        Long requests = redisTemplate.opsForValue().increment(key);
        if (requests != null && requests == 1L) {
            redisTemplate.expire(key, properties.requestWindow());
        }
        if (requests != null && requests > properties.maxRequests()) {
            throw new TooManyAttemptsException("Demasiados envíos en poco tiempo. Inténtalo de nuevo más tarde.");
        }
    }
}
