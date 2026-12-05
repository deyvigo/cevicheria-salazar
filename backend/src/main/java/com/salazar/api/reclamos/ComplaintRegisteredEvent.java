package com.salazar.api.reclamos;

/** Published inside the transaction that stores a complaint sheet. */
public record ComplaintRegisteredEvent(Long complaintId) {}
