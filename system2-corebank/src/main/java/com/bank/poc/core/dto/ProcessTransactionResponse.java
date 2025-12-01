package com.bank.poc.core.dto;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;

@Data
@Builder
public class ProcessTransactionResponse {
    private boolean success;
    private String message;
    private BigDecimal balance;
}
