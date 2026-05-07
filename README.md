# 🌸 花韵 — 鲜花销售管理系统

> **一站式鲜花销售管理平台**，覆盖鲜花商品、客户关系、销售订单全流程，助力花店实现数字化高效运营。

---

## 🛠 技术栈

| 层级 | 技术 |
|------|------|
| **Frontend** | React 18 + Vite + TailwindCSS + Zustand + Recharts |
| **Backend** | Spring Boot 3.2 + MyBatis-Plus + Spring Security + JWT |
| **Database** | MySQL 8.0 |
| **Infra** | 单容器启动 + Nginx |

---

## 🏗️ 系统架构

```mermaid
graph LR
    User[用户浏览器] --> Nginx[Nginx :80]
    Nginx --> |静态资源| React[React SPA]
    Nginx --> |/api/*| Backend[Spring Boot :8000]
    Backend --> |ORM| MySQL[(Local MySQL :3306)]
    Backend --> |JWT| Auth[认证授权]
```

### 核心模块

- **认证模块** — 登录/注册、JWT 令牌、角色鉴权（ADMIN/USER）
- **鲜花管理** — 商品 CRUD、分类关联、库存跟踪、上下架
- **分类管理** — 花卉品类维护、排序、启用/禁用
- **客户管理** — 客户信息维护、关联订单保护
- **订单管理** — 下单(自动扣库存)、确认、交付、取消(自动恢复库存)、订单明细
- **数据概览** — 统计卡片、月度销售趋势图、分类销售占比图
- **用户管理** — 管理员专属，用户 CRUD、角色分配、状态管理
- **个人中心** — 个人信息编辑、密码修改

---

## 💾 数据设计

```mermaid
erDiagram
    users ||--o{ orders : creates
    customers ||--o{ orders : places
    flower_categories ||--o{ flowers : contains
    flowers ||--o{ order_items : sold_in
    orders ||--|{ order_items : has

    users {
        bigint id PK
        varchar username UK
        varchar password
        varchar nickname
        varchar role
        tinyint status
    }
    flower_categories {
        bigint id PK
        varchar name
        int sort_order
        tinyint status
    }
    flowers {
        bigint id PK
        varchar name
        bigint category_id FK
        decimal price
        int stock
        varchar unit
        tinyint status
    }
    customers {
        bigint id PK
        varchar name
        varchar phone
        varchar email
        varchar address
    }
    orders {
        bigint id PK
        varchar order_no UK
        bigint customer_id FK
        decimal total_amount
        varchar status
        bigint created_by FK
    }
    order_items {
        bigint id PK
        bigint order_id FK
        bigint flower_id FK
        varchar flower_name
        decimal price
        int quantity
        decimal subtotal
    }
```

| 参数 | 值 |
|------|------|
| 数据库类型 | MySQL 8.0 |
| 字符集 | utf8mb4 / utf8mb4_unicode_ci |
| Host (容器内) | 127.0.0.1 |
| Port | 3306 |

---

## 🚀 启动指南 (How to Run)

1. 在本仓库外层准备配套 Dockerfile。
2. 在外层目录执行：
   ```bash
   docker build -t flower-shop-3362 .
   docker run --rm -p 3000:80 -p 8000:8000 flower-shop-3362
   ```
3. 等待日志出现 `Flower Shop started`。
4. 访问服务：

## 🔗 服务地址

| 服务 | 地址 |
|------|------|
| **Frontend** | http://localhost:3000 |
| **Backend API** | http://localhost:8000 |
| **Database** | 容器内 127.0.0.1:3306 |

## 🧪 测试账号

| 角色 | 用户名 | 密码 |
|------|--------|------|
| 管理员 | admin | 123456 |
| 普通用户 | user1 | 123456 |
| 普通用户 | user2 | 123456 |

---

## 📂 项目结构

```
repo/
├── README.md                    # 项目文档
├── db/
│   └── init.sql                 # 数据库初始化脚本(含演示数据)
├── backend/                     # Spring Boot 后端
│   ├── settings.xml             # Maven 阿里云镜像配置
│   ├── pom.xml
│   └── src/main/
│       ├── java/com/flower/
│       │   ├── FlowerApplication.java
│       │   ├── config/          # 配置(安全/CORS/MyBatis)
│       │   ├── controller/      # REST 控制器
│       │   ├── service/         # 业务逻辑层
│       │   ├── mapper/          # 数据访问层
│       │   ├── entity/          # 数据实体
│       │   ├── dto/             # 数据传输对象
│       │   ├── security/        # JWT 认证
│       │   ├── exception/       # 全局异常处理
│       │   └── init/            # 数据初始化(BCrypt密码)
│       └── resources/
│           ├── application.yml  # 应用配置
│           └── mapper/          # MyBatis XML
└── frontend/                    # React 前端
    ├── nginx.conf               # Nginx 反向代理配置
    ├── package.json
    ├── vite.config.js
    ├── tailwind.config.js
    └── src/
        ├── main.jsx             # 入口
        ├── App.jsx              # 路由配置
        ├── api/                 # API 请求封装
        ├── store/               # Zustand 状态管理
        ├── utils/               # Axios 拦截器/工具
        ├── components/          # 通用组件(Layout/Modal)
        └── pages/               # 业务页面
```

---

## 🔑 核心功能点

1. **全流程订单管理** — 待确认 → 已确认 → 已交付 / 已取消，自动库存联动
2. **RBAC 权限控制** — 管理员/普通用户双角色，路由守卫 + 接口鉴权双重保障
3. **数据可视化** — 月度销售趋势柱状图 + 分类销售占比饼图
4. **演示数据预填充** — 容器启动即含 14 种鲜花、7 位客户、7 笔订单，开箱即用
5. **BCrypt 运行时密码初始化** — 避免静态哈希不兼容问题，保证测试账号可登录

---

## �️ 关键实现路径 (Development Trajectory)

```
1. 数据库设计 (init.sql) → 6张表 + 外键关系 + 演示数据填充
2. 单容器启动环境 → MySQL + Spring Boot + Nginx 同容器运行
3. 后端骨架搭建 → Entity/Mapper/Service/Controller 分层 + MyBatis XML
4. 安全认证 → JWT + Spring Security + BCrypt 运行时密码初始化
5. 前端骨架搭建 → React Router + Zustand + axios 拦截器
6. 业务页面实现 → Dashboard/鲜花/分类/客户/订单/用户/个人中心
7. 工程加固 → 全局异常处理 + 错误去重 + 外键删除保护 + 管理员自保护
```

---

## �🔧 专业工程实践

### 1. 日志系统
- 使用 SLF4J + Logback，结构化日志输出
- 按模块分级：`com.flower: DEBUG`，`root: INFO`
- 关键业务操作（登录/创建/删除）均有日志记录

### 2. 错误处理
- `GlobalExceptionHandler` 统一捕获所有异常
- 前端 Axios 拦截器：消息去重（2秒 Set）、业务错误标记、统一 Toast
- 删除前检查外键关联，返回友好提示（如"该分类下有 N 种鲜花，无法删除"）

### 3. 数据校验
- 后端：Jakarta Validation (`@NotBlank`, `@Size`, `@Valid`)
- 前端：表单提交前校验（邮箱/手机号格式、必填项）
- 邮箱/手机号：空值可提交、填写则验证格式

### 4. 接口设计
- RESTful API，统一响应格式 `{code, message, data}`
- JWT Bearer Token 认证
- `@PreAuthorize` 方法级权限控制

### 5. 生产级特性清单

| 维度 | 状态 |
|------|------|
| 响应式布局 | ✅ PC + 移动端适配 |
| 数据持久化 | ✅ Docker Volume |
| 模块化架构 | ✅ Controller/Service/Mapper 分层 |
| 中文不乱码 | ✅ utf8mb4 全链路 |
| ORM | ✅ MyBatis-Plus（禁止拼接 SQL） |
| 数据填充 | ✅ init.sql + DataInitializer |
| 容器化 | ✅ 单容器 All-in-one |
| 交互反馈 | ✅ Toast / Loading / 动画过渡 |
| 管理员自保护 | ✅ 不可修改自身角色/不可禁用自身 |
