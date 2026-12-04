package com.salazar.api.reclamos;

import lombok.RequiredArgsConstructor;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

@Component
@RequiredArgsConstructor
public class ComplaintRegisteredListener {
    private final ComplaintNotificationService notificationService;

    // After commit so a failed save never sends mail; async so the response doesn't wait for SMTP
    @Async
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void onComplaintRegistered(ComplaintRegisteredEvent event) {
        notificationService.notifyRegistered(event.complaintId());
    }
}
