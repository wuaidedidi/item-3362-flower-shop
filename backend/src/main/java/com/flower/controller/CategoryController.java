package com.flower.controller;

import com.baomidou.mybatisplus.core.metadata.IPage;
import com.flower.dto.ApiResponse;
import com.flower.entity.FlowerCategory;
import com.flower.service.CategoryService;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/categories")
public class CategoryController {

    private final CategoryService categoryService;

    public CategoryController(CategoryService categoryService) {
        this.categoryService = categoryService;
    }

    @GetMapping
    public ApiResponse<IPage<FlowerCategory>> list(@RequestParam(defaultValue = "1") int page,
                                                    @RequestParam(defaultValue = "10") int size,
                                                    @RequestParam(required = false) String keyword) {
        return ApiResponse.success(categoryService.listCategories(page, size, keyword));
    }

    @GetMapping("/active")
    public ApiResponse<List<FlowerCategory>> listActive() {
        return ApiResponse.success(categoryService.listAllActive());
    }

    @GetMapping("/{id}")
    public ApiResponse<FlowerCategory> getById(@PathVariable Long id) {
        return ApiResponse.success(categoryService.getById(id));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Void> create(@Valid @RequestBody FlowerCategory category) {
        categoryService.create(category);
        return ApiResponse.success("分类创建成功", null);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Void> update(@PathVariable Long id, @Valid @RequestBody FlowerCategory category) {
        categoryService.update(id, category);
        return ApiResponse.success("分类更新成功", null);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Void> delete(@PathVariable Long id) {
        categoryService.delete(id);
        return ApiResponse.success("分类删除成功", null);
    }
}
