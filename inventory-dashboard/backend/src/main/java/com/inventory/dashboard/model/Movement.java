package com.inventory.dashboard.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

/**
 * Represents a single stock movement record.
 */
@JsonIgnoreProperties(ignoreUnknown = true)
public class Movement {

    private String id;
    private String timestamp;
    private String sku;
    private String movementType;
    private int quantity;
    private String warehouse;

    public Movement() {}

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getTimestamp() { return timestamp; }
    public void setTimestamp(String timestamp) { this.timestamp = timestamp; }

    public String getSku() { return sku; }
    public void setSku(String sku) { this.sku = sku; }

    public String getMovementType() { return movementType; }
    public void setMovementType(String movementType) { this.movementType = movementType; }

    public int getQuantity() { return quantity; }
    public void setQuantity(int quantity) { this.quantity = quantity; }

    public String getWarehouse() { return warehouse; }
    public void setWarehouse(String warehouse) { this.warehouse = warehouse; }
}
