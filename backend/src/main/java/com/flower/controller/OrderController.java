package com.flower.controller;

import com.baomidou.mybatisplus.core.metadata.IPage;
import com.flower.dto.ApiResponse;
import com.flower.dto.OrderCreateRequest;
import com.flower.entity.Order;
import com.flower.service.OrderService;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    @GetMapping
    public ApiResponse<IPage<Order>> list(@RequestParam(defaultValue = "1") int page,
                                          @RequestParam(defaultValue = "10") int size,
                                          @RequestParam(required = false) String orderNo,
                                          @RequestParam(required = false) String status,
                                          @RequestParam(required = false) Long customerId) {
        return ApiResponse.success(orderService.listOrders(page, size, orderNo, status, customerId));
    }

    @GetMapping("/{id}")
    public ApiResponse<Order> getById(@PathVariable Long id) {
        return ApiResponse.success(orderService.getById(id));
    }

    @PostMapping
    public ApiResponse<Void> create(@Valid @RequestBody OrderCreateRequest request,
                                    Authentication authentication) {
        orderService.create(request, authentication.getName());
        return ApiResponse.success("订单创建成功", null);
    }

    @PutMapping("/{id}/status")
    public ApiResponse<Void> updateStatus(@PathVariable Long id, @RequestBody Map<String, String> body) {
        String status = body.get("status");
        orderService.updateStatus(id, status);
        return ApiResponse.success("订单状态更新成功", null);
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@PathVariable Long id) {
        orderService.delete(id);
        return ApiResponse.success("订单删除成功", null);
    }
}
