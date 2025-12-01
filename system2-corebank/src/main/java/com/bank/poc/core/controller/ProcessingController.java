package com.bank.poc.core.controller;

import com.bank.poc.core.dto.ProcessTransactionRequest;
import com.bank.poc.core.dto.ProcessTransactionResponse;
import com.bank.poc.core.service.CardService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/process")
@CrossOrigin(origins = "*")
public class ProcessingController {

    private final CardService cardService;

    public ProcessingController(CardService cardService) {
        this.cardService = cardService;
    }

    @PostMapping
    public ResponseEntity<ProcessTransactionResponse> process(
            @Valid @RequestBody ProcessTransactionRequest request) {
        ProcessTransactionResponse response = cardService.processTransaction(request);
        
        if (response.isSuccess()) {
            return ResponseEntity.ok(response);
        } else {
            return ResponseEntity.badRequest().body(response);
        }
    }

    @GetMapping("/health")
    public ResponseEntity<String> health() {
        return ResponseEntity.ok("Core Bank is running on port 8082");
    }
}
