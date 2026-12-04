package com.salazar.api.common.mail;

import java.util.List;

/** Everything the confirmation email shows, already formatted, so this package knows nothing about orders. */
public record OrderConfirmationMail(
        String to,
        String firstName,
        String orderCode,
        String deliveryCode,
        String deliveryCodeHint,
        String customerName,
        String paymentStatus,
        String receiving,
        String paymentSummary,
        OrderDetail detail,
        String purchasedAt,
        String paidAt,
        List<OrderStatusMail.Step> steps,
        int currentStep) {}
