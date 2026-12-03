package com.salazar.api.reclamos;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.Instant;
import java.time.LocalDate;
import org.junit.jupiter.api.Test;

class ComplaintDeadlineTest {
    private static Instant limaNoon(String date) {
        return LocalDate.parse(date).atTime(12, 0).atZone(ComplaintDeadline.LIMA).toInstant();
    }

    @Test
    void fifteenBusinessDaysFromAMondayIsThreeWeeksLater() {
        // Monday 2026-11-02 -> Monday 2026-11-23
        assertThat(ComplaintDeadline.dueDate(limaNoon("2026-11-02"))).isEqualTo(LocalDate.parse("2026-11-23"));
    }

    @Test
    void aSheetFiledOnTheWeekendCountsFromTheNextBusinessDay() {
        // Saturday and Sunday 2026-11-07/08: the first business day is Monday the 9th
        assertThat(ComplaintDeadline.dueDate(limaNoon("2026-11-07"))).isEqualTo(LocalDate.parse("2026-11-27"));
        assertThat(ComplaintDeadline.dueDate(limaNoon("2026-11-08"))).isEqualTo(LocalDate.parse("2026-11-27"));
    }

    @Test
    void aFridaySheetIsDueOnAFriday() {
        assertThat(ComplaintDeadline.dueDate(limaNoon("2026-11-06"))).isEqualTo(LocalDate.parse("2026-11-27"));
    }

    @Test
    void theDeadlineCrossesTheYear() {
        assertThat(ComplaintDeadline.dueDate(limaNoon("2026-12-21"))).isEqualTo(LocalDate.parse("2027-01-11"));
    }

    @Test
    void theDayIsTheOneInLimaNotInUtc() {
        // 03:00 UTC on Tuesday the 3rd is still Monday the 2nd in Lima (UTC-5)
        Instant instant = Instant.parse("2026-11-03T03:00:00Z");
        assertThat(ComplaintDeadline.dueDate(instant)).isEqualTo(LocalDate.parse("2026-11-23"));
    }

    @Test
    void businessDaysLeftCountsOnlyWeekdays() {
        LocalDate due = LocalDate.parse("2026-11-23"); // Monday
        assertThat(ComplaintDeadline.businessDaysLeft(due, LocalDate.parse("2026-11-23"))).isZero();
        assertThat(ComplaintDeadline.businessDaysLeft(due, LocalDate.parse("2026-11-20"))).isEqualTo(1);
        assertThat(ComplaintDeadline.businessDaysLeft(due, LocalDate.parse("2026-11-21"))).isEqualTo(1);
        assertThat(ComplaintDeadline.businessDaysLeft(due, LocalDate.parse("2026-11-16"))).isEqualTo(5);
    }

    @Test
    void businessDaysLeftIsNegativeOnceThePlazoPassed() {
        LocalDate due = LocalDate.parse("2026-11-23");
        assertThat(ComplaintDeadline.businessDaysLeft(due, LocalDate.parse("2026-11-24"))).isEqualTo(-1);
        assertThat(ComplaintDeadline.businessDaysLeft(due, LocalDate.parse("2026-11-28"))).isEqualTo(-4);
        assertThat(ComplaintDeadline.businessDaysLeft(due, LocalDate.parse("2026-11-30"))).isEqualTo(-5);
    }
}
