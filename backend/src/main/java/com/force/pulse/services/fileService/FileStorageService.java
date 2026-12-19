package com.force.pulse.services.fileService;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.*;
import java.util.UUID;

/**
 * Stores files under a single upload root (app.file.upload-dir).
 * A relative upload-dir is resolved against the application's working
 * directory, i.e. the application root. Callers only pass a sub-folder
 * (e.g. "tournament") and get back a path relative to the upload root
 * (e.g. "tournament/1b2c...jpg"), which is what should be saved in the DB.
 */
@Service
public class FileStorageService {

    private final Path rootPath;

    public FileStorageService(@Value("${media.file.upload-dir}") String uploadDir) throws IOException {
        this.rootPath = Paths.get(uploadDir).toAbsolutePath().normalize();
        Files.createDirectories(this.rootPath);
    }

    /**
     * @param file   the uploaded file
     * @param subDir folder relative to the upload root, e.g. "tournament"
     * @return path of the stored file relative to the upload root, e.g.
     *         "tournament/uuid.png"
     */
    public String store(MultipartFile file, String subDir) throws IOException {
        if (file == null || file.isEmpty()) {
            throw new IOException("File is empty");
        }

        Path targetDir = resolveInsideRoot(subDir);
        Files.createDirectories(targetDir);

        String extension = StringUtils.getFilenameExtension(file.getOriginalFilename());
        String filename = UUID.randomUUID() + (extension != null ? "." + extension : "");

        Path targetPath = targetDir.resolve(filename).normalize();
        if (!targetPath.startsWith(targetDir)) {
            throw new SecurityException("Invalid file path");
        }

        try (var in = file.getInputStream()) {
            Files.copy(in, targetPath, StandardCopyOption.REPLACE_EXISTING);
        }

        // Always use "/" so the stored value is the same on every OS
        return rootPath.relativize(targetPath).toString().replace('\\', '/');
    }

    /**
     * @param relativePath path relative to the upload root, as returned by
     *                     {@link #store}
     * @return true if the file existed and was deleted
     */
    public boolean delete(String relativePath) throws IOException {
        if (relativePath == null || relativePath.isBlank()) {
            return false;
        }
        Path filePath = resolveInsideRoot(relativePath);
        if (filePath.equals(rootPath)) {
            throw new SecurityException("Invalid file path");
        }
        return Files.deleteIfExists(filePath);
    }

    /**
     * Resolves a relative path against the upload root and blocks escaping it
     * ("../", absolute paths).
     */
    private Path resolveInsideRoot(String relative) {
        String cleaned = relative == null ? "" : relative.replaceFirst("^[/\\\\]+", "");
        Path resolved = rootPath.resolve(cleaned).normalize();
        if (!resolved.startsWith(rootPath)) {
            throw new SecurityException("Invalid file path");
        }
        return resolved;
    }
}
