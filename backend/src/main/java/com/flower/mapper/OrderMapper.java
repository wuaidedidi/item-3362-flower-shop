package com.flower.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.flower.entity.Order;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;
import java.util.Map;

@Mapper
public interface OrderMapper extends BaseMapper<Order> {

    IPage<Order> selectPageWithDetails(Page<Order> page, @Param("orderNo") String orderNo, @Param("status") String status, @Param("customerId") Long customerId);

    Order selectByIdWithDetails(@Param("id") Long id);

    List<Map<String, Object>> selectMonthlySales();

    List<Map<String, Object>> selectCategorySales();

    Map<String, Object> selectTodayStats();
}
