package com.inventory.dashboard.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.inventory.dashboard.model.Movement;
import org.springframework.stereotype.Service;
import org.springframework.util.ResourceUtils;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.Instant;
import java.util.List;
import java.util.stream.Collectors;

/**
 * Handles reading, filtering, and persisting movement data.
 * Data is stored in a JSON file; after a successful upload it gets replaced.
 */
@Service
public class MovementService {

    private final ObjectMapper objectMapper = new ObjectMapper();

    // Path where data is persisted (writable at runtime)
    private static final String DATA_FILE_PATH = "data/movements.json";
    // Classpath fallback (initial seed data bundled in the jar)
    private static final String CLASSPATH_SEED = "classpath:movements.json";

    /**
     * Returns filtered movements.
     *
     * @param from      start date string YYYY-MM-DD (inclusive)
     * @param to        end date string YYYY-MM-DD (inclusive)
     * @param type      "IN", "OUT", or null for all
     * @param warehouse optional warehouse filter
     */
    public List<Movement> getMovements(String from, String to, String type, String warehouse) throws IOException {
        List<Movement> all = loadData();

        return all.stream()
                .filter(m -> dateInRange(m.getTimestamp(), from, to))
                .filter(m -> type == null || type.isBlank() || m.getMovementType().equalsIgnoreCase(type))
                .filter(m -> warehouse == null || warehouse.isBlank() || warehouse.equalsIgnoreCase("ALL")
                        || warehouse.equalsIgnoreCase(m.getWarehouse()))
                .collect(Collectors.toList());
    }

    /**
     * Persists a new dataset to the writable data file.
     */
    public void saveData(List<Movement> movements) throws IOException {
        Path dir = Paths.get("data");
        if (!Files.exists(dir)) {
            Files.createDirectories(dir);
        }
        objectMapper.writerWithDefaultPrettyPrinter()
                .writeValue(Paths.get(DATA_FILE_PATH).toFile(), movements);
    }

    /**
     * Loads data — from writable file if it exists, else from classpath seed.
     */
    public List<Movement> loadData() throws IOException {
        Path writablePath = Paths.get(DATA_FILE_PATH);
        if (Files.exists(writablePath)) {
            return objectMapper.readValue(writablePath.toFile(), new TypeReference<>() {});
        }
        // Fall back to bundled seed file
        File seedFile = ResourceUtils.getFile(CLASSPATH_SEED);
        return objectMapper.readValue(seedFile, new TypeReference<>() {});
    }

    // -----------------------------------------------------------------------
    // Helpers
    // -----------------------------------------------------------------------

    /**
     * Checks whether a timestamp ISO string falls within [from, to] (date-only comparison).
     */
    private boolean dateInRange(String timestamp, String from, String to) {
        if (timestamp == null) return false;
        try {
            // Extract date part: "2026-03-10T17:46:00Z" -> "2026-03-10"
            String dateStr = timestamp.substring(0, 10);
            boolean afterFrom = (from == null || from.isBlank()) || dateStr.compareTo(from) >= 0;
            boolean beforeTo  = (to   == null || to.isBlank())   || dateStr.compareTo(to)   <= 0;
            return afterFrom && beforeTo;
        } catch (Exception e) {
            return false;
        }
    }
}
