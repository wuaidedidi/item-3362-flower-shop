package com.flower.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.flower.entity.Flower;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

@Mapper
public interface FlowerMapper extends BaseMapper<Flower> {

    IPage<Flower> selectPageWithCategory(Page<Flower> page, @Param("name") String name, @Param("categoryId") Long categoryId, @Param("status") Integer status);

    Flower selectByIdWithCategory(@Param("id") Long id);
}
