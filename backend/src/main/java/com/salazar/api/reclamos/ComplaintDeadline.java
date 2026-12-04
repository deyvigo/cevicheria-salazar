package com.salazar.api.reclamos;

import java.time.DayOfWeek;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;

/** The 15 business days to answer a sheet, counted Monday to Friday; holidays are not subtracted. */
public final class ComplaintDeadline {
    public static final int BUSINESS_DAYS = 15;
    public static final ZoneId LIMA = ZoneId.of("America/Lima");

    private ComplaintDeadline() {}

    public static LocalDate dueDate(Instant createdAt) {
        LocalDate date = createdAt.atZone(LIMA).toLocalDate();
        int counted = 0;
        while (counted < BUSINESS_DAYS) {
            date = date.plusDays(1);
            if (isBusinessDay(date)) counted++;
        }
        return date;
    }

    /** Business days from today to the due date: 0 on the day, negative once it has passed. */
    public static int businessDaysLeft(LocalDate dueDate, LocalDate today) {
        if (dueDate.equals(today)) return 0;
        boolean late = dueDate.isBefore(today);
        LocalDate from = late ? dueDate : today;
        LocalDate to = late ? today : dueDate;
        int days = 0;
        for (LocalDate date = from.plusDays(1); !date.isAfter(to); date = date.plusDays(1)) {
            if (isBusinessDay(date)) days++;
        }
        return late ? -days : days;
    }

    private static boolean isBusinessDay(LocalDate date) {
        DayOfWeek day = date.getDayOfWeek();
        return day != DayOfWeek.SATURDAY && day != DayOfWeek.SUNDAY;
    }
}
