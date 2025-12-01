package com.bank.poc.gateway.controller;

import com.bank.poc.gateway.dto.System2Response;
import com.bank.poc.gateway.dto.TransactionRequest;
import com.bank.poc.gateway.dto.TransactionResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.HttpServerErrorException;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestTemplate;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.math.BigDecimal;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/transaction")
@CrossOrigin(origins = "*")
public class TransactionController {

    private final RestTemplate restTemplate;
    private final String system2BaseUrl;
    private final ObjectMapper objectMapper;

    public TransactionController(RestTemplate restTemplate,
                                 @Value("${system2.base-url}") String system2BaseUrl,
                                 ObjectMapper objectMapper) {
        this.restTemplate = restTemplate;
        this.system2BaseUrl = system2BaseUrl;
        this.objectMapper = objectMapper;
    }

    @PostMapping
    public TransactionResponse handleTransaction(@RequestBody TransactionRequest request) {

        if (isNullOrEmpty(request.getCardNumber()) ||
            isNullOrEmpty(request.getPin()) ||
            request.getAmount() == null ||
            isNullOrEmpty(request.getType())) {
            return TransactionResponse.builder()
                    .success(false)
                    .message("cardNumber, pin, amount and type are required")
                    .build();
        }

        if (request.getAmount().compareTo(BigDecimal.ZERO) <= 0) {
            return TransactionResponse.builder()
                    .success(false)
                    .message("Amount must be positive")
                    .build();
        }

        String type = request.getType().toLowerCase();
        if (!type.equals("withdraw") && !type.equals("topup")) {
            return TransactionResponse.builder()
                    .success(false)
                    .message("Type must be 'withdraw' or 'topup'")
                    .build();
        }

        if (!request.getCardNumber().startsWith("4")) {
            return TransactionResponse.builder()
                    .success(false)
                    .message("Card range not supported")
                    .build();
        }

        String url = system2BaseUrl + "/process";
        try {
            System2Response system2Response =
                    restTemplate.postForObject(url, request, System2Response.class);

            if (system2Response == null) {
                return TransactionResponse.builder()
                        .success(false)
                        .message("System 2 returned null response")
                        .build();
            }

            return TransactionResponse.builder()
                    .success(system2Response.isSuccess())
                    .message(system2Response.getMessage())
                    .balance(system2Response.getBalance())
                    .build();
        } catch (HttpClientErrorException e) {
            String responseBody = e.getResponseBodyAsString();
            
            if (responseBody != null && !responseBody.isEmpty()) {
                try {
                    System2Response errorResponse = objectMapper.readValue(responseBody, System2Response.class);
                    if (errorResponse != null && errorResponse.getMessage() != null) {
                        return TransactionResponse.builder()
                                .success(false)
                                .message(errorResponse.getMessage())
                                .balance(errorResponse.getBalance())
                                .build();
                    }
                } catch (Exception parseException) {
                    try {
                        System2Response errorResponse = e.getResponseBodyAs(System2Response.class);
                        if (errorResponse != null && errorResponse.getMessage() != null) {
                            return TransactionResponse.builder()
                                    .success(false)
                                    .message(errorResponse.getMessage())
                                    .balance(errorResponse.getBalance())
                                    .build();
                        }
                    } catch (Exception ignored) {
                    }
                }
            }
            
            if (e.getStatusCode() == HttpStatus.NOT_FOUND) {
                return TransactionResponse.builder()
                        .success(false)
                        .message("Endpoint not found. Please check if core bank service is running on port 8082")
                        .build();
            }
            
            if (e.getStatusCode() == HttpStatus.UNAUTHORIZED) {
                String message = extractMessageFromJson(responseBody);
                if (message != null) {
                    return TransactionResponse.builder()
                            .success(false)
                            .message(message)
                            .build();
                }
                return TransactionResponse.builder()
                        .success(false)
                        .message("Invalid PIN")
                        .build();
            }
            
            if (responseBody != null) {
                if (responseBody.contains("\"message\"")) {
                    String message = extractMessageFromJson(responseBody);
                    if (message != null && !message.isEmpty()) {
                        return TransactionResponse.builder()
                                .success(false)
                                .message(message)
                                .build();
                    }
                }
                
                String validationMessage = extractValidationErrorFromJson(responseBody);
                if (validationMessage != null && !validationMessage.isEmpty()) {
                    return TransactionResponse.builder()
                            .success(false)
                            .message(validationMessage)
                            .build();
                }
            }
            
            String cleanMessage = responseBody != null && responseBody.length() < 200 
                    ? extractValidationErrorFromJson(responseBody) != null 
                        ? extractValidationErrorFromJson(responseBody)
                        : responseBody.replaceAll("^\\{.*?\"(amount|message|cardNumber|pin)\"\\s*:\\s*\"([^\"]+)\".*?\\}$", "$2")
                    : "An error occurred. Please try again.";
            
            return TransactionResponse.builder()
                    .success(false)
                    .message(cleanMessage)
                    .build();
        } catch (HttpServerErrorException e) {
            return TransactionResponse.builder()
                    .success(false)
                    .message("Core bank server error: " + e.getStatusCode())
                    .build();
        } catch (RestClientException e) {
            return TransactionResponse.builder()
                    .success(false)
                    .message("Cannot connect to core bank service. Please ensure it's running on " + system2BaseUrl)
                    .build();
        }
    }

    @GetMapping
    public ResponseEntity<Map<String, Object>> info() {
        Map<String, Object> response = new HashMap<>();
        response.put("message", "Transaction Gateway API - Use POST /transaction to process transactions");
        response.put("endpoints", Map.of(
            "GET /transaction", "API information",
            "GET /transaction/health", "Health check",
            "POST /transaction", "Process transaction"
        ));
        return ResponseEntity.ok(response);
    }

    @GetMapping("/health")
    public ResponseEntity<String> health() {
        return ResponseEntity.ok("Gateway is running on port 8081");
    }

    private boolean isNullOrEmpty(String s) {
        return s == null || s.isBlank();
    }
    
    private String extractMessageFromJson(String json) {
        if (json == null || json.isEmpty()) {
            return null;
        }
        try {
            int messageIndex = json.indexOf("\"message\"");
            if (messageIndex > 0) {
                int start = json.indexOf(":", messageIndex) + 1;
                while (start < json.length() && (json.charAt(start) == ' ' || json.charAt(start) == '\t')) {
                    start++;
                }
                if (start < json.length() && json.charAt(start) == '"') {
                    start++;
                    int end = json.indexOf("\"", start);
                    if (end > start) {
                        return json.substring(start, end);
                    }
                } else {
                    int end = json.indexOf(",", start);
                    if (end == -1) end = json.indexOf("}", start);
                    if (end == -1) end = json.indexOf("\n", start);
                    if (end > start) {
                        return json.substring(start, end).trim();
                    }
                }
            }
        } catch (Exception e) {
        }
        return null;
    }
    
    private String extractValidationErrorFromJson(String json) {
        if (json == null || json.isEmpty()) {
            return null;
        }
        try {
            if (json.startsWith("{") && json.contains(":")) {
                int colonIndex = json.indexOf(":");
                if (colonIndex > 0) {
                    int valueStart = colonIndex + 1;
                    while (valueStart < json.length() && (json.charAt(valueStart) == ' ' || json.charAt(valueStart) == '\t')) {
                        valueStart++;
                    }
                    if (valueStart < json.length() && json.charAt(valueStart) == '"') {
                        valueStart++;
                        int valueEnd = json.indexOf("\"", valueStart);
                        if (valueEnd > valueStart) {
                            return json.substring(valueStart, valueEnd);
                        }
                    }
                }
            }
        } catch (Exception e) {
        }
        return null;
    }
}
