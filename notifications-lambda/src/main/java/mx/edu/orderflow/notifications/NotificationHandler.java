package mx.edu.orderflow.notifications;

import java.util.Map;

public class NotificationHandler {
    private final NotificationService service = new NotificationService();

    public Map<String, Object> handleRequest(Map<String, Object> event) {
        String orderId = event != null && event.get("orderId") != null
                ? event.get("orderId").toString()
                : null;
        String customerId = event != null && event.get("customerId") != null
                ? event.get("customerId").toString()
                : "guest";

        NotificationMessage msg = service.confirmation(orderId, customerId);
        return Map.of(
                "orderId", msg.orderId(),
                "customerId", msg.customerId(),
                "message", msg.message()
        );
    }
}