package com.salazar.api.negocio;

import com.salazar.api.catalogo.ImageStorage;
import com.salazar.api.catalogo.ImageType;
import com.salazar.api.catalogo.ImageUrlResolver;
import com.salazar.api.catalogo.StorageCleanup;
import com.salazar.api.common.exception.FieldInvalidException;
import com.salazar.api.negocio.dto.HeroSlideResponse;
import com.salazar.api.negocio.dto.HeroSlidesRequest;
import java.io.IOException;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.function.Function;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

@Service
@RequiredArgsConstructor
public class HeroSlideService {
    public static final int MAX_SLIDES = 8;
    private static final String FOLDER = "hero";
    static final long MAX_IMAGE_BYTES = 5L * 1024 * 1024;
    private static final String FIELD = "slides";

    private final HeroSlideRepository repository;
    private final ImageStorage imageStorage;
    private final ImageUrlResolver imageUrlResolver;

    @Transactional(readOnly = true)
    public List<HeroSlideResponse> list() {
        return repository.findAllByOrderByPositionAsc().stream().map(this::toResponse).toList();
    }

    @Transactional
    public List<HeroSlideResponse> replace(
            HeroSlidesRequest request, List<MultipartFile> smallFiles, List<MultipartFile> largeFiles) {
        List<HeroSlidesRequest.Entry> entries = request.slides();
        if (entries.isEmpty() || entries.size() > MAX_SLIDES) {
            throw new FieldInvalidException(FIELD, "El carrusel debe tener entre 1 y " + MAX_SLIDES + " fotos.");
        }
        List<Upload> smalls = read(smallFiles);
        List<Upload> larges = read(largeFiles);
        if (smalls.size() != larges.size()) throw invalidList();

        Map<Long, HeroSlide> existing = repository.findAll().stream()
                .collect(Collectors.toMap(HeroSlide::getId, Function.identity()));
        Set<Long> kept = new HashSet<>();
        Set<Integer> usedFiles = new HashSet<>();
        for (HeroSlidesRequest.Entry entry : entries) {
            if ((entry.id() == null) == (entry.file() == null)) throw invalidList();
            if (entry.id() != null) {
                if (!existing.containsKey(entry.id()) || !kept.add(entry.id())) throw invalidList();
            } else if (entry.file() < 0 || entry.file() >= smalls.size() || !usedFiles.add(entry.file())) {
                throw invalidList();
            }
        }
        if (usedFiles.size() != smalls.size()) throw invalidList();

        StorageCleanup cleanup = StorageCleanup.register(imageStorage);
        existing.values().stream().filter(slide -> !kept.contains(slide.getId())).forEach(slide -> {
            cleanup.deleteAfterCommit(slide.getSmallPath());
            cleanup.deleteAfterCommit(slide.getLargePath());
            repository.delete(slide);
        });
        for (int position = 0; position < entries.size(); position++) {
            HeroSlidesRequest.Entry entry = entries.get(position);
            if (entry.id() != null) {
                existing.get(entry.id()).moveTo(position);
            } else {
                String small = upload(smalls.get(entry.file()), cleanup);
                String large = upload(larges.get(entry.file()), cleanup);
                repository.save(new HeroSlide(small, large, position));
            }
        }
        repository.flush();
        return list();
    }

    private List<Upload> read(List<MultipartFile> files) {
        List<Upload> uploads = new ArrayList<>();
        if (files == null) return uploads;
        for (MultipartFile file : files) {
            if (file.getSize() > MAX_IMAGE_BYTES) throw invalidImage();
            byte[] data;
            try {
                data = file.getBytes();
            } catch (IOException ex) {
                throw invalidImage();
            }
            uploads.add(new Upload(data, ImageType.detect(data).orElseThrow(HeroSlideService::invalidImage)));
        }
        return uploads;
    }

    private String upload(Upload upload, StorageCleanup cleanup) {
        String path = imageStorage.upload(upload.data(), upload.type(), FOLDER);
        cleanup.deleteIfRolledBack(path);
        return path;
    }

    private HeroSlideResponse toResponse(HeroSlide slide) {
        return new HeroSlideResponse(
                slide.getId(), imageUrlResolver.resolve(slide.getSmallPath()), imageUrlResolver.resolve(slide.getLargePath()));
    }

    private static FieldInvalidException invalidList() {
        return new FieldInvalidException(FIELD, "La lista de fotos no es válida.");
    }

    private static FieldInvalidException invalidImage() {
        return new FieldInvalidException(FIELD, "Solo JPG, PNG o WebP de hasta 5 MB.");
    }

    private record Upload(byte[] data, ImageType type) {}
}
