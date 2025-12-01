package com.bank.poc.core.service;

import com.bank.poc.core.dto.ProcessTransactionRequest;
import com.bank.poc.core.dto.ProcessTransactionResponse;
import com.bank.poc.core.entity.Card;
import com.bank.poc.core.entity.Transaction;
import com.bank.poc.core.enums.TransactionStatus;
import com.bank.poc.core.enums.TransactionType;
import com.bank.poc.core.exception.CardNotFoundException;
import com.bank.poc.core.exception.InsufficientFundsException;
import com.bank.poc.core.exception.InvalidPinException;
import com.bank.poc.core.repository.CardRepository;
import com.bank.poc.core.repository.TransactionRepository;
import com.bank.poc.core.util.HashUtil;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Lazy;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Service
public class CardService {

    private static final Logger logger = LoggerFactory.getLogger(CardService.class);

    private final CardRepository cardRepository;
    private final TransactionRepository transactionRepository;
    
    @Autowired
    @Lazy
    private CardService self; 

    public CardService(CardRepository cardRepository, TransactionRepository transactionRepository) {
        this.cardRepository = cardRepository;
        this.transactionRepository = transactionRepository;
    }

    @Transactional
    public ProcessTransactionResponse processTransaction(ProcessTransactionRequest req) {
        String cardNumber = req.getCardNumber();
        String typeStr = req.getType();
        BigDecimal amount = req.getAmount();

        logger.info("Processing transaction - Card: {}, Type: {}, Amount: {}", 
                maskCardNumber(cardNumber), typeStr, amount);

        TransactionType type;
        if ("withdraw".equalsIgnoreCase(typeStr)) {
            type = TransactionType.WITHDRAW;
        } else if ("topup".equalsIgnoreCase(typeStr)) {
            type = TransactionType.TOPUP;
        } else {
            logger.warn("Invalid transaction type: {} for card: {}", typeStr, maskCardNumber(cardNumber));
            return createAndSaveTransaction(cardNumber, null, amount,
                    "Invalid transaction type", TransactionStatus.FAILED);
        }

        Card card = cardRepository.findById(cardNumber)
                .orElseThrow(() -> {
                    logger.warn("Card not found: {}", maskCardNumber(cardNumber));
                    self.saveTransactionInNewTransaction(cardNumber, type, amount, TransactionStatus.FAILED, "Card not found");
                    return new CardNotFoundException(cardNumber);
                });

        String providedPinHash = HashUtil.sha256(req.getPin());
        if (!providedPinHash.equals(card.getPinHash())) {
            logger.warn("Invalid PIN attempt for card: {}", maskCardNumber(cardNumber));
            self.saveTransactionInNewTransaction(cardNumber, type, amount, TransactionStatus.FAILED, "Invalid PIN");
            throw new InvalidPinException();
        }

        BigDecimal newBalance;
        String message;

        if (type == TransactionType.WITHDRAW) {
            if (card.getBalance().compareTo(amount) < 0) {
                logger.warn("Insufficient funds - Card: {}, Balance: {}, Requested: {}", 
                        maskCardNumber(cardNumber), card.getBalance(), amount);
                self.saveTransactionInNewTransaction(cardNumber, type, amount, TransactionStatus.FAILED, 
                        "Insufficient funds. Balance: " + card.getBalance() + ", Requested: " + amount);
                throw new InsufficientFundsException(card.getBalance(), amount);
            }
            newBalance = card.getBalance().subtract(amount);
            message = "Withdrawal successful";
        } else { // TOPUP
            newBalance = card.getBalance().add(amount);
            message = "Top-up successful";
        }

        card.setBalance(newBalance);
        cardRepository.save(card);

        self.saveTransactionInNewTransaction(cardNumber, type, amount, TransactionStatus.SUCCESS, message);

        logger.info("Transaction successful - Card: {}, Type: {}, New Balance: {}", 
                maskCardNumber(cardNumber), type, newBalance);

        return ProcessTransactionResponse.builder()
                .success(true)
                .message(message)
                .balance(newBalance)
                .build();
    }

    private String maskCardNumber(String cardNumber) {
        if (cardNumber == null || cardNumber.length() < 4) {
            return "****";
        }
        return "****" + cardNumber.substring(cardNumber.length() - 4);
    }

    private ProcessTransactionResponse createAndSaveTransaction(
            String cardNumber,
            TransactionType type,
            BigDecimal amount,
            String message,
            TransactionStatus status) {

        self.saveTransactionInNewTransaction(cardNumber, type, amount, status, message);

        return ProcessTransactionResponse.builder()
                .success(status == TransactionStatus.SUCCESS)
                .message(message)
                .balance(null)
                .build();
    }

    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void saveTransactionInNewTransaction(String cardNumber,
                                 TransactionType type,
                                 BigDecimal amount,
                                 TransactionStatus status,
                                 String message) {

        try {
            Transaction tx = Transaction.builder()
                    .cardNumber(cardNumber)
                    .type(type)
                    .amount(amount)
                    .status(status)
                    .message(message)
                    .createdAt(LocalDateTime.now())
                    .build();

            Transaction saved = transactionRepository.save(tx);
            transactionRepository.flush();
            logger.info("Transaction saved successfully - ID: {}, Card: {}, Type: {}, Status: {}", 
                    saved.getId(), maskCardNumber(cardNumber), type, status);
        } catch (Exception e) {
            logger.error("Failed to save transaction for card: {}, error: {}", 
                    maskCardNumber(cardNumber), e.getMessage(), e);
            throw e;
        }
    }
}
