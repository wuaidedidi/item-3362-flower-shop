package com.flower.controller;

import com.baomidou.mybatisplus.core.metadata.IPage;
import com.flower.dto.ApiResponse;
import com.flower.entity.Customer;
import com.flower.service.CustomerService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/customers")
public class CustomerController {

    private final CustomerService customerService;

    public CustomerController(CustomerService customerService) {
        this.customerService = customerService;
    }

    @GetMapping
    public ApiResponse<IPage<Customer>> list(@RequestParam(defaultValue = "1") int page,
                                              @RequestParam(defaultValue = "10") int size,
                                              @RequestParam(required = false) String keyword) {
        return ApiResponse.success(customerService.listCustomers(page, size, keyword));
    }

    @GetMapping("/all")
    public ApiResponse<List<Customer>> listAll() {
        return ApiResponse.success(customerService.listAll());
    }

    @GetMapping("/{id}")
    public ApiResponse<Customer> getById(@PathVariable Long id) {
        return ApiResponse.success(customerService.getById(id));
    }

    @PostMapping
    public ApiResponse<Void> create(@Valid @RequestBody Customer customer) {
        customerService.create(customer);
        return ApiResponse.success("客户创建成功", null);
    }

    @PutMapping("/{id}")
    public ApiResponse<Void> update(@PathVariable Long id, @Valid @RequestBody Customer customer) {
        customerService.update(id, customer);
        return ApiResponse.success("客户更新成功", null);
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@PathVariable Long id) {
        customerService.delete(id);
        return ApiResponse.success("客户删除成功", null);
    }
}
