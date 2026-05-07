package com.flower.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.flower.entity.Flower;
import com.flower.entity.FlowerCategory;
import com.flower.exception.BusinessException;
import com.flower.mapper.FlowerCategoryMapper;
import com.flower.mapper.FlowerMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.util.List;

@Service
public class CategoryService {

    private static final Logger log = LoggerFactory.getLogger(CategoryService.class);

    private final FlowerCategoryMapper categoryMapper;
    private final FlowerMapper flowerMapper;

    public CategoryService(FlowerCategoryMapper categoryMapper, FlowerMapper flowerMapper) {
        this.categoryMapper = categoryMapper;
        this.flowerMapper = flowerMapper;
    }

    public IPage<FlowerCategory> listCategories(int page, int size, String keyword) {
        LambdaQueryWrapper<FlowerCategory> wrapper = new LambdaQueryWrapper<>();
        if (StringUtils.hasText(keyword)) {
            wrapper.like(FlowerCategory::getName, keyword);
        }
        wrapper.orderByAsc(FlowerCategory::getSortOrder);
        return categoryMapper.selectPage(new Page<>(page, size), wrapper);
    }

    public List<FlowerCategory> listAllActive() {
        return categoryMapper.selectList(
                new LambdaQueryWrapper<FlowerCategory>()
                        .eq(FlowerCategory::getStatus, 1)
                        .orderByAsc(FlowerCategory::getSortOrder));
    }

    public FlowerCategory getById(Long id) {
        FlowerCategory category = categoryMapper.selectById(id);
        if (category == null) {
            throw new BusinessException("分类不存在");
        }
        return category;
    }

    @Transactional
    public void create(FlowerCategory category) {
        Long count = categoryMapper.selectCount(
                new LambdaQueryWrapper<FlowerCategory>().eq(FlowerCategory::getName, category.getName()));
        if (count > 0) {
            throw new BusinessException("分类名称已存在");
        }
        categoryMapper.insert(category);
        log.info("创建鲜花分类: {}", category.getName());
    }

    @Transactional
    public void update(Long id, FlowerCategory category) {
        FlowerCategory existing = categoryMapper.selectById(id);
        if (existing == null) {
            throw new BusinessException("分类不存在");
        }
        Long count = categoryMapper.selectCount(
                new LambdaQueryWrapper<FlowerCategory>()
                        .eq(FlowerCategory::getName, category.getName())
                        .ne(FlowerCategory::getId, id));
        if (count > 0) {
            throw new BusinessException("分类名称已存在");
        }
        category.setId(id);
        categoryMapper.updateById(category);
        log.info("更新鲜花分类: id={}", id);
    }

    @Transactional
    public void delete(Long id) {
        FlowerCategory category = categoryMapper.selectById(id);
        if (category == null) {
            throw new BusinessException("分类不存在");
        }
        Long flowerCount = flowerMapper.selectCount(
                new LambdaQueryWrapper<Flower>().eq(Flower::getCategoryId, id));
        if (flowerCount > 0) {
            throw new BusinessException("该分类下有 " + flowerCount + " 种鲜花，无法删除");
        }
        categoryMapper.deleteById(id);
        log.info("删除鲜花分类: id={}", id);
    }
}
