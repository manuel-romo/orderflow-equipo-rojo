package mx.edu.orderflow.notifications;

import org.junit.jupiter.api.Test;
import java.util.Map;
import static org.junit.jupiter.api.Assertions.*;

class NotificationHandlerTest {

    @Test
    void handlesValidEvent() {
        var handler = new NotificationHandler();
        var response = handler.handleRequest(Map.of("orderId", "1001", "customerId", "c-1"));

        assertEquals("1001", response.get("orderId"));
        assertEquals("c-1", response.get("customerId"));
        assertEquals("Order 1001 confirmed", response.get("message"));
    }

    @Test
    void defaultsCustomerIdToGuestWhenMissing() {
        var handler = new NotificationHandler();
        var response = handler.handleRequest(Map.of("orderId", "1002"));

        assertEquals("1002", response.get("orderId"));
        assertEquals("guest", response.get("customerId"));
        assertEquals("Order 1002 confirmed", response.get("message"));
    }

    @Test
    void throwsWhenOrderIdMissing() {
        var handler = new NotificationHandler();
        assertThrows(IllegalArgumentException.class, () -> handler.handleRequest(Map.of()));
    }

    @Test
    void throwsWhenEventIsNull() {
        var handler = new NotificationHandler();
        assertThrows(IllegalArgumentException.class, () -> handler.handleRequest(null));
    }
}