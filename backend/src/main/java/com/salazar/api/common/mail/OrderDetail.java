package com.salazar.api.common.mail;

import java.util.List;

/**
 * The dishes and amounts of an order, already formatted, so this package knows nothing about orders.
 * {@code discountLabel} and {@code discount} are null when no coupon was applied.
 */
public record OrderDetail(
        List<Line> items, String subtotal, String discountLabel, String discount, String delivery, String total) {
    public record Line(String name, int quantity, String unitPrice, String lineTotal) {}
}
