package com.example.order;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class OrderServiceTest {

    @Mock
    PaymentGateway gateway;

    @InjectMocks
    OrderService service;

    @Test
    void successfulCheckoutReturnsPaidAndCorrectTotal() {
        when(gateway.charge("C-1", 60.0)).thenReturn(true);

        Order order = service.checkout("C-1", 2, 30.0);

        assertEquals("PAID", order.getStatus());
        assertEquals(60.0, order.getTotal(), 0.001);
        verify(gateway).charge("C-1", 60.0);
    }

    @Test
    void declinedPaymentReturnsFailed() {
        when(gateway.charge("C-1", 60.0)).thenReturn(false);

        Order order = service.checkout("C-1", 2, 30.0);

        assertEquals("FAILED", order.getStatus());
    }

    @Test
    void missingCustomerIdIsRejected() {
        assertThrows(IllegalArgumentException.class,
                () -> service.checkout("", 2, 30.0));
        assertThrows(IllegalArgumentException.class,
                () -> service.checkout(null, 2, 30.0));
        verifyNoInteractions(gateway);
    }

    @Test
    void quantityZeroIsRejected() {
        assertThrows(IllegalArgumentException.class,
                () -> service.checkout("C-1", 0, 30.0));
        verifyNoInteractions(gateway);
    }

    @Test
    void negativeQuantityIsRejected() {
        assertThrows(IllegalArgumentException.class,
                () -> service.checkout("C-1", -1, 30.0));
        verifyNoInteractions(gateway);
    }

    @Test
    void unitPriceZeroOrLessIsRejected() {
        assertThrows(IllegalArgumentException.class,
                () -> service.checkout("C-1", 2, 0));
        assertThrows(IllegalArgumentException.class,
                () -> service.checkout("C-1", 2, -5));
        verifyNoInteractions(gateway);
    }

    @Test
    void subtotalExactly100GetsNoDiscount() {
        when(gateway.charge("C-1", 100.0)).thenReturn(true);

        Order order = service.checkout("C-1", 5, 20.0);

        assertEquals(100.0, order.getTotal(), 0.001);
        verify(gateway).charge("C-1", 100.0);
    }

    @Test
    void subtotalJustAbove100GetsDiscount() {
        when(gateway.charge("C-1", 90.009)).thenReturn(true);

        Order order = service.checkout("C-1", 1, 100.01);

        assertEquals(90.009, order.getTotal(), 0.001);
    }
}