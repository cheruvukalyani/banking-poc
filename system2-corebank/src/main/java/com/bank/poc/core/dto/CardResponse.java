package com.bank.poc.core.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CardResponse {
    private boolean success;
    private String message;
    private String cardNumber;
    private BigDecimal balance;
}

