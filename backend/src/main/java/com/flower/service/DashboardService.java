package com.flower.service;

import com.flower.entity.Customer;
import com.flower.entity.Flower;
import com.flower.entity.Order;
import com.flower.mapper.CustomerMapper;
import com.flower.mapper.FlowerMapper;
import com.flower.mapper.OrderMapper;
import org.springframework.stereotype.Service;

import java.util.*;

@Service
public class DashboardService {

    private final OrderMapper orderMapper;
    private final FlowerMapper flowerMapper;
    private final CustomerMapper customerMapper;

    public DashboardService(OrderMapper orderMapper, FlowerMapper flowerMapper, CustomerMapper customerMapper) {
        this.orderMapper = orderMapper;
        this.flowerMapper = flowerMapper;
        this.customerMapper = customerMapper;
    }

    public Map<String, Object> getStats() {
        Map<String, Object> stats = new HashMap<>();

        Long totalOrders = orderMapper.selectCount(null);
        Long totalFlowers = flowerMapper.selectCount(null);
        Long totalCustomers = customerMapper.selectCount(null);

        Map<String, Object> todayStats = orderMapper.selectTodayStats();

        stats.put("totalOrders", totalOrders);
        stats.put("totalFlowers", totalFlowers);
        stats.put("totalCustomers", totalCustomers);
        stats.put("todayOrders", todayStats != null ? todayStats.get("today_orders") : 0);
        stats.put("todaySales", todayStats != null ? todayStats.get("today_sales") : 0);

        List<Map<String, Object>> monthlySales = orderMapper.selectMonthlySales();
        stats.put("monthlySales", monthlySales);

        List<Map<String, Object>> categorySales = orderMapper.selectCategorySales();
        stats.put("categorySales", categorySales);

        return stats;
    }
}
