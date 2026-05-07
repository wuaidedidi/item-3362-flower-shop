package com.flower.dto;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.util.List;

@Data
public class OrderCreateRequest {

    @NotNull(message = "客户不能为空")
    private Long customerId;

    private String remark;

    @NotEmpty(message = "订单明细不能为空")
    private List<OrderItemRequest> items;

    @Data
    public static class OrderItemRequest {
        @NotNull(message = "鲜花不能为空")
        private Long flowerId;

        @NotNull(message = "数量不能为空")
        private Integer quantity;
    }
}
