package com.bank.poc.core.exception;

import com.bank.poc.core.dto.ProcessTransactionRequest;
import com.bank.poc.core.dto.ProcessTransactionResponse;
import com.bank.poc.core.entity.Transaction;
import com.bank.poc.core.enums.TransactionStatus;
import com.bank.poc.core.enums.TransactionType;
import com.bank.poc.core.repository.TransactionRepository;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

@RestControllerAdvice
public class GlobalExceptionHandler {

    private final TransactionRepository transactionRepository;

    public GlobalExceptionHandler(TransactionRepository transactionRepository) {
        this.transactionRepository = transactionRepository;
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, String>> handleValidationExceptions(
            MethodArgumentNotValidException ex) {
        Map<String, String> errors = new HashMap<>();
        ex.getBindingResult().getAllErrors().forEach((error) -> {
            String fieldName = ((FieldError) error).getField();
            String errorMessage = error.getDefaultMessage();
            errors.put(fieldName, errorMessage);
        });
        return ResponseEntity.badRequest().body(errors);
    }

    @ExceptionHandler(CardNotFoundException.class)
    public ResponseEntity<ProcessTransactionResponse> handleCardNotFoundException(
            CardNotFoundException ex, HttpServletRequest request) {
        String cardNumber = extractCardNumber(ex.getMessage());
        saveFailedTransaction(cardNumber, null, null, ex.getMessage());
        
        ProcessTransactionResponse response = ProcessTransactionResponse.builder()
                .success(false)
                .message(ex.getMessage())
                .balance(null)
                .build();
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
    }

    @ExceptionHandler(InvalidPinException.class)
    public ResponseEntity<ProcessTransactionResponse> handleInvalidPinException(
            InvalidPinException ex, HttpServletRequest request) {
        saveFailedTransaction(null, null, null, ex.getMessage());
        
        ProcessTransactionResponse response = ProcessTransactionResponse.builder()
                .success(false)
                .message(ex.getMessage())
                .balance(null)
                .build();
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(response);
    }

    @ExceptionHandler(InsufficientFundsException.class)
    public ResponseEntity<ProcessTransactionResponse> handleInsufficientFundsException(
            InsufficientFundsException ex, HttpServletRequest request) {
        saveFailedTransaction(null, TransactionType.WITHDRAW, null, ex.getMessage());
        
        ProcessTransactionResponse response = ProcessTransactionResponse.builder()
                .success(false)
                .message(ex.getMessage())
                .balance(null)
                .build();
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
    }

    private void saveFailedTransaction(String cardNumber, TransactionType type, 
                                      java.math.BigDecimal amount, String message) {
        try {
            Transaction tx = Transaction.builder()
                    .cardNumber(cardNumber)
                    .type(type)
                    .amount(amount)
                    .status(TransactionStatus.FAILED)
                    .message(message)
                    .createdAt(LocalDateTime.now())
                    .build();
            transactionRepository.save(tx);
        } catch (Exception e) {
        }
    }

    private String extractCardNumber(String message) {
        if (message != null && message.contains("Card not found: ")) {
            return message.substring(message.indexOf("Card not found: ") + 16);
        }
        return null;
    }

    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<ProcessTransactionResponse> handleIllegalArgumentException(
            IllegalArgumentException ex) {
        ProcessTransactionResponse response = ProcessTransactionResponse.builder()
                .success(false)
                .message(ex.getMessage())
                .balance(null)
                .build();
        return ResponseEntity.badRequest().body(response);
    }

    @ExceptionHandler(RuntimeException.class)
    public ResponseEntity<ProcessTransactionResponse> handleRuntimeException(
            RuntimeException ex) {
        ProcessTransactionResponse response = ProcessTransactionResponse.builder()
                .success(false)
                .message("An error occurred: " + ex.getMessage())
                .balance(null)
                .build();
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<Map<String, String>> handleGenericException(Exception ex) {
        Map<String, String> error = new HashMap<>();
        error.put("error", "Internal server error");
        error.put("message", ex.getMessage());
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
    }
}

