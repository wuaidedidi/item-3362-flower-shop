package com.flower.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.flower.entity.Customer;
import com.flower.entity.Order;
import com.flower.exception.BusinessException;
import com.flower.mapper.CustomerMapper;
import com.flower.mapper.OrderMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.util.List;

@Service
public class CustomerService {

    private static final Logger log = LoggerFactory.getLogger(CustomerService.class);

    private final CustomerMapper customerMapper;
    private final OrderMapper orderMapper;

    public CustomerService(CustomerMapper customerMapper, OrderMapper orderMapper) {
        this.customerMapper = customerMapper;
        this.orderMapper = orderMapper;
    }

    public IPage<Customer> listCustomers(int page, int size, String keyword) {
        LambdaQueryWrapper<Customer> wrapper = new LambdaQueryWrapper<>();
        if (StringUtils.hasText(keyword)) {
            wrapper.and(w -> w.like(Customer::getName, keyword)
                    .or().like(Customer::getPhone, keyword));
        }
        wrapper.orderByDesc(Customer::getCreatedAt);
        return customerMapper.selectPage(new Page<>(page, size), wrapper);
    }

    public List<Customer> listAll() {
        return customerMapper.selectList(
                new LambdaQueryWrapper<Customer>().orderByDesc(Customer::getCreatedAt));
    }

    public Customer getById(Long id) {
        Customer customer = customerMapper.selectById(id);
        if (customer == null) {
            throw new BusinessException("客户不存在");
        }
        return customer;
    }

    @Transactional
    public void create(Customer customer) {
        validateEmailAndPhone(customer.getEmail(), customer.getPhone());
        customerMapper.insert(customer);
        log.info("创建客户: {}", customer.getName());
    }

    @Transactional
    public void update(Long id, Customer customer) {
        Customer existing = customerMapper.selectById(id);
        if (existing == null) {
            throw new BusinessException("客户不存在");
        }
        validateEmailAndPhone(customer.getEmail(), customer.getPhone());
        customer.setId(id);
        customerMapper.updateById(customer);
        log.info("更新客户信息: id={}", id);
    }

    @Transactional
    public void delete(Long id) {
        Customer customer = customerMapper.selectById(id);
        if (customer == null) {
            throw new BusinessException("客户不存在");
        }
        Long orderCount = orderMapper.selectCount(
                new LambdaQueryWrapper<Order>().eq(Order::getCustomerId, id));
        if (orderCount > 0) {
            throw new BusinessException("该客户有 " + orderCount + " 条关联订单，无法删除");
        }
        customerMapper.deleteById(id);
        log.info("删除客户: id={}", id);
    }

    private void validateEmailAndPhone(String email, String phone) {
        if (StringUtils.hasText(email) && !email.matches("^[\\w.-]+@[\\w.-]+\\.[a-zA-Z]{2,}$")) {
            throw new BusinessException("邮箱格式不正确");
        }
        if (StringUtils.hasText(phone) && !phone.matches("^1[3-9]\\d{9}$")) {
            throw new BusinessException("手机号格式不正确");
        }
    }
}
