package com.salazar.api.pedidos;

import com.salazar.api.common.mail.OrderDetail;
import com.salazar.api.common.mail.OrderStatusMail;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;

/** What the order emails share: the progress line and the formatted dishes and amounts. */
final class OrderMailSupport {
    private OrderMailSupport() {}

    /** The progress line the customer follows; it mirrors the milestones of "Mis pedidos". */
    static List<OrderStatusMail.Step> steps(DeliveryType type) {
        boolean pickup = type == DeliveryType.RECOJO;
        return List.of(
                new OrderStatusMail.Step("Recibido", "received"),
                new OrderStatusMail.Step("Confirmado", "confirmed"),
                new OrderStatusMail.Step("Preparando", "preparing"),
                pickup ? new OrderStatusMail.Step("Listo para recoger", "pickup") : new OrderStatusMail.Step("En camino", "delivery"),
                new OrderStatusMail.Step(pickup ? "Recogido" : "Entregado", "done"));
    }

    static int stepIndex(DeliveryStatus status) {
        return switch (status) {
            case PENDIENTE -> 0;
            case CONFIRMADO -> 1;
            case EN_PREPARACION, LISTO_PARA_ENVIO -> 2;
            case LISTO_PARA_RECOGER, EN_CAMINO -> 3;
            case ENTREGADO -> 4;
            default -> throw new IllegalArgumentException("Estado sin paso en la línea: " + status);
        };
    }

    static OrderDetail detail(Order order) {
        List<OrderDetail.Line> lines = order.getItems().stream()
                .map(item -> new OrderDetail.Line(
                        item.getProductName(), item.getQuantity(), price(item.getUnitPrice()), price(item.getLineTotal())))
                .toList();
        boolean discounted = order.getDiscount().signum() > 0;
        return new OrderDetail(
                lines,
                price(order.getSubtotal()),
                discounted ? "Descuento (" + order.getCouponCode() + ")" : null,
                discounted ? "- " + price(order.getDiscount()) : null,
                order.getDeliveryType() == DeliveryType.RECOJO ? "Recojo en tienda, sin costo" : price(order.getDeliveryPrice()),
                price(order.getTotal()));
    }

    static String price(BigDecimal value) {
        return "S/ " + value.setScale(2, RoundingMode.HALF_UP).toPlainString();
    }
}
