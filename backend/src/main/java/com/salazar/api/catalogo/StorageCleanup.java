package com.salazar.api.catalogo;

import java.util.ArrayList;
import java.util.List;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

/**
 * Keeps storage consistent with the database: objects uploaded by a transaction that rolls back are removed,
 * and objects of images dropped by it are removed only once the change is committed.
 */
public final class StorageCleanup implements TransactionSynchronization {
    private final ImageStorage storage;
    private final List<String> uploaded = new ArrayList<>();
    private final List<String> removed = new ArrayList<>();

    private StorageCleanup(ImageStorage storage) {
        this.storage = storage;
    }

    public static StorageCleanup register(ImageStorage storage) {
        StorageCleanup cleanup = new StorageCleanup(storage);
        TransactionSynchronizationManager.registerSynchronization(cleanup);
        return cleanup;
    }

    public void deleteIfRolledBack(String path) {
        uploaded.add(path);
    }

    public void deleteAfterCommit(String path) {
        removed.add(path);
    }

    @Override
    public void afterCompletion(int status) {
        List<String> toDelete = status == STATUS_COMMITTED ? removed : uploaded;
        toDelete.forEach(storage::deleteQuietly);
    }
}
