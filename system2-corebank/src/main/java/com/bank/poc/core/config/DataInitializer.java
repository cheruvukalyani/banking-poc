package com.bank.poc.core.config;

import com.bank.poc.core.entity.Card;
import com.bank.poc.core.repository.CardRepository;
import com.bank.poc.core.util.HashUtil;
import jakarta.annotation.PostConstruct;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;

@Component
public class DataInitializer {

    private final CardRepository cardRepository;

    public DataInitializer(CardRepository cardRepository) {
        this.cardRepository = cardRepository;
    }

    @PostConstruct
    public void init() {
        String cardNumber = "4123456789012345";
        if (!cardRepository.existsById(cardNumber)) {
            Card card = Card.builder()
                    .cardNumber(cardNumber)
                    .pinHash(HashUtil.sha256("1234"))
                    .balance(BigDecimal.valueOf(1000))
                    .build();
            cardRepository.save(card);
        }
    }
}
