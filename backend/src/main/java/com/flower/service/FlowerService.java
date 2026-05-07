package com.flower.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.flower.entity.Flower;
import com.flower.entity.OrderItem;
import com.flower.exception.BusinessException;
import com.flower.mapper.FlowerMapper;
import com.flower.mapper.OrderItemMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class FlowerService {

    private static final Logger log = LoggerFactory.getLogger(FlowerService.class);

    private final FlowerMapper flowerMapper;
    private final OrderItemMapper orderItemMapper;

    public FlowerService(FlowerMapper flowerMapper, OrderItemMapper orderItemMapper) {
        this.flowerMapper = flowerMapper;
        this.orderItemMapper = orderItemMapper;
    }

    public IPage<Flower> listFlowers(int page, int size, String name, Long categoryId, Integer status) {
        return flowerMapper.selectPageWithCategory(new Page<>(page, size), name, categoryId, status);
    }

    public Flower getById(Long id) {
        Flower flower = flowerMapper.selectByIdWithCategory(id);
        if (flower == null) {
            throw new BusinessException("鲜花不存在");
        }
        return flower;
    }

    public List<Flower> listAllActive() {
        return flowerMapper.selectList(
                new LambdaQueryWrapper<Flower>()
                        .eq(Flower::getStatus, 1)
                        .gt(Flower::getStock, 0)
                        .orderByDesc(Flower::getCreatedAt));
    }

    @Transactional
    public void create(Flower flower) {
        flowerMapper.insert(flower);
        log.info("创建鲜花: {}", flower.getName());
    }

    @Transactional
    public void update(Long id, Flower flower) {
        Flower existing = flowerMapper.selectById(id);
        if (existing == null) {
            throw new BusinessException("鲜花不存在");
        }
        flower.setId(id);
        flowerMapper.updateById(flower);
        log.info("更新鲜花信息: id={}", id);
    }

    @Transactional
    public void delete(Long id) {
        Flower flower = flowerMapper.selectById(id);
        if (flower == null) {
            throw new BusinessException("鲜花不存在");
        }
        Long itemCount = orderItemMapper.selectCount(
                new LambdaQueryWrapper<OrderItem>().eq(OrderItem::getFlowerId, id));
        if (itemCount > 0) {
            throw new BusinessException("该鲜花已关联 " + itemCount + " 条订单记录，无法删除");
        }
        flowerMapper.deleteById(id);
        log.info("删除鲜花: id={}", id);
    }
}
