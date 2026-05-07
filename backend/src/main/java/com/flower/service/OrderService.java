package com.flower.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.flower.dto.OrderCreateRequest;
import com.flower.entity.*;
import com.flower.exception.BusinessException;
import com.flower.mapper.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.concurrent.atomic.AtomicInteger;

@Service
public class OrderService {

    private static final Logger log = LoggerFactory.getLogger(OrderService.class);
    private static final AtomicInteger ORDER_SEQ = new AtomicInteger(0);

    private final OrderMapper orderMapper;
    private final OrderItemMapper orderItemMapper;
    private final FlowerMapper flowerMapper;
    private final CustomerMapper customerMapper;
    private final UserMapper userMapper;

    public OrderService(OrderMapper orderMapper, OrderItemMapper orderItemMapper,
                        FlowerMapper flowerMapper, CustomerMapper customerMapper, UserMapper userMapper) {
        this.orderMapper = orderMapper;
        this.orderItemMapper = orderItemMapper;
        this.flowerMapper = flowerMapper;
        this.customerMapper = customerMapper;
        this.userMapper = userMapper;
    }

    public IPage<Order> listOrders(int page, int size, String orderNo, String status, Long customerId) {
        return orderMapper.selectPageWithDetails(new Page<>(page, size), orderNo, status, customerId);
    }

    public Order getById(Long id) {
        Order order = orderMapper.selectByIdWithDetails(id);
        if (order == null) {
            throw new BusinessException("订单不存在");
        }
        return order;
    }

    @Transactional
    public void create(OrderCreateRequest request, String username) {
        Customer customer = customerMapper.selectById(request.getCustomerId());
        if (customer == null) {
            throw new BusinessException("客户不存在");
        }

        User user = userMapper.selectOne(
                new LambdaQueryWrapper<User>().eq(User::getUsername, username));

        Order order = new Order();
        order.setOrderNo(generateOrderNo());
        order.setCustomerId(request.getCustomerId());
        order.setStatus("PENDING");
        order.setRemark(request.getRemark());
        order.setCreatedBy(user != null ? user.getId() : null);

        BigDecimal totalAmount = BigDecimal.ZERO;

        for (OrderCreateRequest.OrderItemRequest itemReq : request.getItems()) {
            Flower flower = flowerMapper.selectById(itemReq.getFlowerId());
            if (flower == null) {
                throw new BusinessException("鲜花不存在，ID: " + itemReq.getFlowerId());
            }
            if (flower.getStatus() == 0) {
                throw new BusinessException("鲜花「" + flower.getName() + "」已下架");
            }
            if (flower.getStock() < itemReq.getQuantity()) {
                throw new BusinessException("鲜花「" + flower.getName() + "」库存不足，当前库存: " + flower.getStock());
            }
            BigDecimal subtotal = flower.getPrice().multiply(BigDecimal.valueOf(itemReq.getQuantity()));
            totalAmount = totalAmount.add(subtotal);
        }

        order.setTotalAmount(totalAmount);
        orderMapper.insert(order);

        for (OrderCreateRequest.OrderItemRequest itemReq : request.getItems()) {
            Flower flower = flowerMapper.selectById(itemReq.getFlowerId());

            OrderItem item = new OrderItem();
            item.setOrderId(order.getId());
            item.setFlowerId(flower.getId());
            item.setFlowerName(flower.getName());
            item.setPrice(flower.getPrice());
            item.setQuantity(itemReq.getQuantity());
            item.setSubtotal(flower.getPrice().multiply(BigDecimal.valueOf(itemReq.getQuantity())));
            orderItemMapper.insert(item);

            flower.setStock(flower.getStock() - itemReq.getQuantity());
            flowerMapper.updateById(flower);
        }

        log.info("创建订单: {}, 客户: {}, 金额: {}", order.getOrderNo(), customer.getName(), totalAmount);
    }

    @Transactional
    public void updateStatus(Long id, String status) {
        Order order = orderMapper.selectById(id);
        if (order == null) {
            throw new BusinessException("订单不存在");
        }

        String currentStatus = order.getStatus();
        boolean valid = switch (status) {
            case "CONFIRMED" -> "PENDING".equals(currentStatus);
            case "DELIVERED" -> "CONFIRMED".equals(currentStatus);
            case "CANCELLED" -> "PENDING".equals(currentStatus) || "CONFIRMED".equals(currentStatus);
            default -> false;
        };

        if (!valid) {
            throw new BusinessException("当前订单状态不允许此操作");
        }

        if ("CANCELLED".equals(status)) {
            java.util.List<OrderItem> items = orderItemMapper.selectList(
                    new LambdaQueryWrapper<OrderItem>().eq(OrderItem::getOrderId, id));
            for (OrderItem item : items) {
                if (item.getFlowerId() != null) {
                    Flower flower = flowerMapper.selectById(item.getFlowerId());
                    if (flower != null) {
                        flower.setStock(flower.getStock() + item.getQuantity());
                        flowerMapper.updateById(flower);
                    }
                }
            }
        }

        order.setStatus(status);
        orderMapper.updateById(order);
        log.info("更新订单状态: {} -> {}", order.getOrderNo(), status);
    }

    @Transactional
    public void delete(Long id) {
        Order order = orderMapper.selectById(id);
        if (order == null) {
            throw new BusinessException("订单不存在");
        }
        if (!"CANCELLED".equals(order.getStatus())) {
            throw new BusinessException("只能删除已取消的订单");
        }
        orderItemMapper.delete(
                new LambdaQueryWrapper<OrderItem>().eq(OrderItem::getOrderId, id));
        orderMapper.deleteById(id);
        log.info("删除订单: {}", order.getOrderNo());
    }

    private String generateOrderNo() {
        String dateStr = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMdd"));
        int seq = ORDER_SEQ.incrementAndGet();
        return "ORD" + dateStr + String.format("%03d", seq);
    }
}
