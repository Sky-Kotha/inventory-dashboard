package com.inventory.dashboard.controller;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.inventory.dashboard.model.Movement;
import com.inventory.dashboard.service.MovementService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.security.MessageDigest;
import java.util.HexFormat;
import java.util.List;
import java.util.Map;

/**
 * Exposes REST endpoints consumed by the React frontend.
 */
@RestController
@RequestMapping("/api")
public class MovementController {

    private final MovementService movementService;
    private final ObjectMapper objectMapper = new ObjectMapper();

    public MovementController(MovementService movementService) {
        this.movementService = movementService;
    }

    /**
     * GET /api/movements
     * Query params: from, to, type (IN|OUT), warehouse (optional)
     */
    @GetMapping("/movements")
    public ResponseEntity<?> getMovements(
            @RequestParam(required = false) String from,
            @RequestParam(required = false) String to,
            @RequestParam(required = false) String type,
            @RequestParam(required = false) String warehouse) {
        try {
            List<Movement> result = movementService.getMovements(from, to, type, warehouse);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body(Map.of("error", "Failed to fetch movements: " + e.getMessage()));
        }
    }

    /**
     * POST /api/verify-file
     * Accepts: multipart file + sha256 digest string
     * - Recomputes SHA-256 from file bytes
     * - Compares with frontend-provided digest
     * - If match: persists JSON and returns parsed data
     * - If mismatch: returns 400 with error message
     */
    @PostMapping("/verify-file")
    public ResponseEntity<?> verifyAndUpload(
            @RequestParam("file") MultipartFile file,
            @RequestParam("sha256") String providedHash) {
        try {
            byte[] fileBytes = file.getBytes();

            // Recompute SHA-256 on server side
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hashBytes = digest.digest(fileBytes);
            String computedHash = HexFormat.of().formatHex(hashBytes);

            // Compare hashes (case-insensitive)
            if (!computedHash.equalsIgnoreCase(providedHash.trim())) {
                return ResponseEntity.badRequest()
                        .body(Map.of(
                                "valid", false,
                                "message", "SHA-256 mismatch. File may be corrupted or tampered.",
                                "expected", computedHash,
                                "received", providedHash
                        ));
            }

            // Parse and persist
            List<Movement> movements = objectMapper.readValue(fileBytes, new TypeReference<>() {});
            movementService.saveData(movements);

            return ResponseEntity.ok(Map.of(
                    "valid", true,
                    "message", "File verified and stored successfully.",
                    "count", movements.size(),
                    "data", movements
            ));

        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body(Map.of("error", "Server error during verification: " + e.getMessage()));
        }
    }

    /**
     * GET /api/warehouses - returns distinct warehouse names for the filter dropdown
     */
    @GetMapping("/warehouses")
    public ResponseEntity<?> getWarehouses() {
        try {
            List<Movement> all = movementService.loadData();
            List<String> warehouses = all.stream()
                    .map(Movement::getWarehouse)
                    .filter(w -> w != null && !w.isBlank())
                    .distinct()
                    .sorted()
                    .toList();
            return ResponseEntity.ok(warehouses);
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body(Map.of("error", e.getMessage()));
        }
    }
}
