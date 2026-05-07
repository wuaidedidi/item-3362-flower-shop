package com.flower.controller;

import com.baomidou.mybatisplus.core.metadata.IPage;
import com.flower.dto.ApiResponse;
import com.flower.entity.Flower;
import com.flower.service.FlowerService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/flowers")
public class FlowerController {

    private final FlowerService flowerService;

    public FlowerController(FlowerService flowerService) {
        this.flowerService = flowerService;
    }

    @GetMapping
    public ApiResponse<IPage<Flower>> list(@RequestParam(defaultValue = "1") int page,
                                           @RequestParam(defaultValue = "10") int size,
                                           @RequestParam(required = false) String name,
                                           @RequestParam(required = false) Long categoryId,
                                           @RequestParam(required = false) Integer status) {
        return ApiResponse.success(flowerService.listFlowers(page, size, name, categoryId, status));
    }

    @GetMapping("/active")
    public ApiResponse<List<Flower>> listActive() {
        return ApiResponse.success(flowerService.listAllActive());
    }

    @GetMapping("/{id}")
    public ApiResponse<Flower> getById(@PathVariable Long id) {
        return ApiResponse.success(flowerService.getById(id));
    }

    @PostMapping
    public ApiResponse<Void> create(@Valid @RequestBody Flower flower) {
        flowerService.create(flower);
        return ApiResponse.success("鲜花创建成功", null);
    }

    @PutMapping("/{id}")
    public ApiResponse<Void> update(@PathVariable Long id, @Valid @RequestBody Flower flower) {
        flowerService.update(id, flower);
        return ApiResponse.success("鲜花更新成功", null);
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@PathVariable Long id) {
        flowerService.delete(id);
        return ApiResponse.success("鲜花删除成功", null);
    }
}
