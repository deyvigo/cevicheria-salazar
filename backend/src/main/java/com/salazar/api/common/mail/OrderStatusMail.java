package com.salazar.api.common.mail;

import java.util.List;

/**
 * A milestone of an order, already worded, so this package knows nothing about orders.
 * {@code steps} is the whole progress line and {@code currentStep} the index of the one just reached.
 * {@code detail} is null for the milestones that do not list the dishes.
 */
public record OrderStatusMail(
        String to,
        String firstName,
        String orderCode,
        String message,
        List<Step> steps,
        int currentStep,
        OrderDetail detail) {
    /** {@code icon} names a bundled image under {@code mail/icons}, e.g. "preparing". */
    public record Step(String label, String icon) {}
}
