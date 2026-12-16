package com.force.pulse.services.fileService;

import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.*;
import java.util.UUID;

@Service
public class FileStorageService {

    public String store(MultipartFile file, String uploadDir) throws IOException {

        Path uploadPath = Paths.get(uploadDir)
                .toAbsolutePath()
                .normalize();

        Files.createDirectories(uploadPath);

        String extension = StringUtils.getFilenameExtension(
                file.getOriginalFilename());

        String filename = UUID.randomUUID() +
                (extension != null ? "." + extension : "");

        Path targetPath = uploadPath.resolve(filename).normalize();

        if (!targetPath.startsWith(uploadPath)) {
            throw new SecurityException("Invalid file path");
        }

        Files.copy(file.getInputStream(), targetPath);

        return Paths.get(uploadDir, filename).toString();
    }

    public boolean delete(String uploadDir, String relativePath) throws IOException {

        if (relativePath == null || relativePath.isBlank()) {
            return false;
        }

        Path uploadPath = Paths.get(uploadDir)
                .toAbsolutePath()
                .normalize();

        Path filePath = uploadPath.resolve(relativePath)
                .toAbsolutePath()
                .normalize();

        // Prevent deleting files outside the upload directory
        if (!filePath.startsWith(uploadPath) ||
                filePath.equals(uploadPath)) {
            throw new SecurityException("Invalid file path");
        }

        return Files.deleteIfExists(filePath);
    }
}