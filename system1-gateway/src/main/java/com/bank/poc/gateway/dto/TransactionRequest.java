package com.bank.poc.gateway.dto;

import lombok.Data;

import java.math.BigDecimal;

@Data
public class TransactionRequest {
    private String cardNumber;
    private String pin;
    private BigDecimal amount;
    private String type;
}
