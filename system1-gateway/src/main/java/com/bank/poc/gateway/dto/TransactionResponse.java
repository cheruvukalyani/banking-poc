package com.bank.poc.gateway.dto;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;

@Data
@Builder
public class TransactionResponse {
    private boolean success;
    private String message;
    private BigDecimal balance;
}
