package com.bank.poc.core.controller;

import com.bank.poc.core.dto.CardRegistrationRequest;
import com.bank.poc.core.dto.CardResponse;
import com.bank.poc.core.dto.CardVerificationRequest;
import com.bank.poc.core.entity.Card;
import com.bank.poc.core.entity.Transaction;
import com.bank.poc.core.repository.CardRepository;
import com.bank.poc.core.repository.TransactionRepository;
import com.bank.poc.core.util.HashUtil;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/cards")
@CrossOrigin(origins = "*")
public class CardController {

    private final CardRepository cardRepository;
    private final TransactionRepository transactionRepository;

    public CardController(CardRepository cardRepository, TransactionRepository transactionRepository) {
        this.cardRepository = cardRepository;
        this.transactionRepository = transactionRepository;
    }

    @GetMapping("/{cardNumber}")
    public ResponseEntity<Card> getCard(@PathVariable String cardNumber) {
        return cardRepository.findById(cardNumber)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/{cardNumber}/transactions")
    public ResponseEntity<List<Transaction>> getCardTransactions(@PathVariable String cardNumber) {
        if (!cardRepository.existsById(cardNumber)) {
            return ResponseEntity.notFound().build();
        }
        List<Transaction> transactions = transactionRepository.findByCardNumberOrderByCreatedAtDesc(cardNumber);
        return ResponseEntity.ok(transactions);
    }

    @PostMapping("/register")
    public ResponseEntity<CardResponse> registerCard(@Valid @RequestBody CardRegistrationRequest request) {
        if (cardRepository.existsById(request.getCardNumber())) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(CardResponse.builder()
                            .success(false)
                            .message("Card already exists. Please use verify endpoint to login.")
                            .build());
        }

        if (!request.getCardNumber().startsWith("4")) {
            return ResponseEntity.badRequest()
                    .body(CardResponse.builder()
                            .success(false)
                            .message("Card number must start with '4'")
                            .build());
        }

        String pinHash = HashUtil.sha256(request.getPin());
        Card newCard = Card.builder()
                .cardNumber(request.getCardNumber())
                .pinHash(pinHash)
                .balance(BigDecimal.ZERO)
                .build();

        cardRepository.save(newCard);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(CardResponse.builder()
                        .success(true)
                        .message("Card registered successfully")
                        .cardNumber(newCard.getCardNumber())
                        .balance(newCard.getBalance())
                        .build());
    }

    @PostMapping("/verify")
    public ResponseEntity<CardResponse> verifyCard(@Valid @RequestBody CardVerificationRequest request) {
        Card card = cardRepository.findById(request.getCardNumber())
                .orElse(null);

        if (card == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(CardResponse.builder()
                            .success(false)
                            .message("Card not found. Please register first.")
                            .build());
        }

        String providedPinHash = HashUtil.sha256(request.getPin());
        if (!providedPinHash.equals(card.getPinHash())) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(CardResponse.builder()
                            .success(false)
                            .message("Invalid PIN")
                            .build());
        }

        return ResponseEntity.ok(CardResponse.builder()
                .success(true)
                .message("Card verified successfully")
                .cardNumber(card.getCardNumber())
                .balance(card.getBalance())
                .build());
    }
}
