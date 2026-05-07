SET NAMES utf8mb4;

CREATE DATABASE IF NOT EXISTS flower_shop CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE flower_shop;

-- 用户表
CREATE TABLE IF NOT EXISTS users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    nickname VARCHAR(50),
    email VARCHAR(100),
    phone VARCHAR(20),
    avatar VARCHAR(255),
    role VARCHAR(20) NOT NULL DEFAULT 'USER' COMMENT 'ADMIN/USER',
    status TINYINT NOT NULL DEFAULT 1 COMMENT '1-启用 0-禁用',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 鲜花分类表
CREATE TABLE IF NOT EXISTS flower_categories (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL,
    description VARCHAR(255),
    sort_order INT NOT NULL DEFAULT 0,
    status TINYINT NOT NULL DEFAULT 1 COMMENT '1-启用 0-禁用',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 鲜花表
CREATE TABLE IF NOT EXISTS flowers (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    category_id BIGINT,
    price DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    stock INT NOT NULL DEFAULT 0,
    unit VARCHAR(20) NOT NULL DEFAULT '束',
    image_url VARCHAR(500),
    description TEXT,
    status TINYINT NOT NULL DEFAULT 1 COMMENT '1-上架 0-下架',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES flower_categories(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 客户表
CREATE TABLE IF NOT EXISTS customers (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL,
    phone VARCHAR(20),
    email VARCHAR(100),
    address VARCHAR(255),
    remark VARCHAR(500),
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 订单表
CREATE TABLE IF NOT EXISTS orders (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    order_no VARCHAR(50) NOT NULL UNIQUE,
    customer_id BIGINT,
    total_amount DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING' COMMENT 'PENDING/CONFIRMED/DELIVERED/CANCELLED',
    remark VARCHAR(500),
    created_by BIGINT,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE SET NULL,
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 订单明细表
CREATE TABLE IF NOT EXISTS order_items (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    order_id BIGINT NOT NULL,
    flower_id BIGINT,
    flower_name VARCHAR(100) NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    quantity INT NOT NULL,
    subtotal DECIMAL(12,2) NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (flower_id) REFERENCES flowers(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 初始用户数据 (密码由 DataInitializer 在运行时用 BCrypt 加密)
INSERT INTO users (username, password, nickname, role, status) VALUES
('admin', 'PLACEHOLDER', '系统管理员', 'ADMIN', 1),
('user1', 'PLACEHOLDER', '张店员', 'USER', 1),
('user2', 'PLACEHOLDER', '李店员', 'USER', 1);

-- 初始分类数据
INSERT INTO flower_categories (name, description, sort_order, status) VALUES
('玫瑰系列', '各色玫瑰，象征爱情与浪漫', 1, 1),
('百合系列', '清新淡雅，寓意百年好合', 2, 1),
('康乃馨系列', '温馨感恩，适合送长辈', 3, 1),
('向日葵系列', '阳光积极，代表希望与活力', 4, 1),
('混搭花束', '多种花材精心搭配', 5, 1),
('永生花系列', '经过特殊工艺处理，可长久保存', 6, 1);

-- 初始鲜花数据
INSERT INTO flowers (name, category_id, price, stock, unit, image_url, description, status) VALUES
('红玫瑰花束(11朵)', 1, 128.00, 50, '束', '/images/red-rose.jpg', '精选11朵A级红玫瑰，搭配满天星和尤加利叶，韩式包装', 1),
('粉玫瑰花束(19朵)', 1, 199.00, 35, '束', '/images/pink-rose.jpg', '19朵粉色玫瑰，搭配粉色满天星，梦幻浪漫', 1),
('白玫瑰花束(33朵)', 1, 299.00, 20, '束', '/images/white-rose.jpg', '33朵白玫瑰，纯洁无暇，高端礼盒包装', 1),
('香槟玫瑰礼盒', 1, 258.00, 25, '盒', '/images/champagne-rose.jpg', '19朵香槟玫瑰，搭配桔梗，高级礼盒装', 1),
('白百合花束', 2, 168.00, 30, '束', '/images/white-lily.jpg', '6支多头白百合，清新淡雅，适合探望', 1),
('粉百合花束', 2, 188.00, 25, '束', '/images/pink-lily.jpg', '6支多头粉百合，搭配绿叶，温馨大方', 1),
('康乃馨花束(感恩)', 3, 99.00, 60, '束', '/images/carnation-thanks.jpg', '19朵混色康乃馨，搭配满天星，感恩之选', 1),
('粉康乃馨礼盒', 3, 158.00, 40, '盒', '/images/pink-carnation.jpg', '33朵粉色康乃馨，精美礼盒，送妈妈首选', 1),
('向日葵花束(毕业季)', 4, 138.00, 45, '束', '/images/sunflower.jpg', '6朵向日葵搭配绿色小雏菊，朝气蓬勃', 1),
('向日葵礼盒(前程似锦)', 4, 198.00, 30, '盒', '/images/sunflower-box.jpg', '9朵向日葵礼盒装，寓意前程似锦', 1),
('韩式混搭花束', 5, 168.00, 35, '束', '/images/korean-mix.jpg', '玫瑰+洋桔梗+雏菊混搭，清新自然', 1),
('法式浪漫花篮', 5, 328.00, 15, '篮', '/images/french-basket.jpg', '多种进口花材，法式风格花篮，大气高端', 1),
('永生玫瑰礼盒', 6, 399.00, 20, '盒', '/images/preserved-rose.jpg', '进口永生玫瑰，精美亚克力礼盒，可保存3-5年', 1),
('永生花音乐盒', 6, 268.00, 18, '个', '/images/music-box.jpg', '永生花搭配音乐盒，旋转设计，浪漫礼物', 1);

-- 初始客户数据
INSERT INTO customers (name, phone, email, address, remark) VALUES
('王小美', '13800138001', 'xiaomei@example.com', '北京市朝阳区建国路88号', '老客户，偏好玫瑰'),
('李大伟', '13900139002', 'dawei@example.com', '上海市浦东新区陆家嘴金融中心', '企业客户，常订大型花篮'),
('张丽丽', '13700137003', 'lili@example.com', '广州市天河区天河城', '喜欢百合和康乃馨'),
('赵明', '13600136004', 'zhaoming@example.com', '深圳市南山区科技园', '每周固定订花'),
('陈婷婷', '13500135005', 'tingting@example.com', '杭州市西湖区龙井路', '偏好永生花系列'),
('刘强', '13400134006', 'liuqiang@example.com', '成都市锦江区春熙路', '节日送花需求多'),
('孙悦', '13300133007', 'sunyue@example.com', '南京市鼓楼区中山路', '新客户');

-- 初始订单数据
INSERT INTO orders (order_no, customer_id, total_amount, status, remark, created_by, created_at) VALUES
('ORD20250201001', 1, 327.00, 'DELIVERED', '情人节订花', 1, '2025-02-01 10:30:00'),
('ORD20250205002', 2, 726.00, 'DELIVERED', '公司年会用花', 1, '2025-02-05 14:20:00'),
('ORD20250210003', 3, 168.00, 'DELIVERED', '送母亲', 2, '2025-02-10 09:15:00'),
('ORD20250214004', 1, 498.00, 'DELIVERED', '情人节', 1, '2025-02-14 08:00:00'),
('ORD20250220005', 4, 138.00, 'CONFIRMED', '每周订花', 2, '2025-02-20 11:00:00'),
('ORD20250222006', 5, 399.00, 'PENDING', '永生花礼盒', 1, '2025-02-22 16:30:00'),
('ORD20250224007', 6, 268.00, 'PENDING', '生日礼物', 2, '2025-02-24 13:45:00');

-- 初始订单明细数据
INSERT INTO order_items (order_id, flower_id, flower_name, price, quantity, subtotal) VALUES
(1, 1, '红玫瑰花束(11朵)', 128.00, 1, 128.00),
(1, 2, '粉玫瑰花束(19朵)', 199.00, 1, 199.00),
(2, 3, '白玫瑰花束(33朵)', 299.00, 1, 299.00),
(2, 12, '法式浪漫花篮', 328.00, 1, 328.00),
(2, 7, '康乃馨花束(感恩)', 99.00, 1, 99.00),
(3, 5, '白百合花束', 168.00, 1, 168.00),
(4, 3, '白玫瑰花束(33朵)', 299.00, 1, 299.00),
(4, 2, '粉玫瑰花束(19朵)', 199.00, 1, 199.00),
(5, 9, '向日葵花束(毕业季)', 138.00, 1, 138.00),
(6, 13, '永生玫瑰礼盒', 399.00, 1, 399.00),
(7, 14, '永生花音乐盒', 268.00, 1, 268.00);
