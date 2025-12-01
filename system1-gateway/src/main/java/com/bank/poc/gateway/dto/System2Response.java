package com.bank.poc.gateway.dto;

import lombok.Data;

import java.math.BigDecimal;

@Data
public class System2Response {
    private boolean success;
    private String message;
    private BigDecimal balance;
}
