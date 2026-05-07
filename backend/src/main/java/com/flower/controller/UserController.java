package com.flower.controller;

import com.baomidou.mybatisplus.core.metadata.IPage;
import com.flower.dto.ApiResponse;
import com.flower.dto.PasswordUpdateRequest;
import com.flower.dto.ProfileUpdateRequest;
import com.flower.dto.UserDTO;
import com.flower.entity.User;
import com.flower.service.UserService;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping("/me")
    public ApiResponse<Map<String, Object>> getCurrentUser(Authentication authentication) {
        User user = userService.getCurrentUser(authentication.getName());
        return ApiResponse.success(toSafeUser(user));
    }

    @PutMapping("/me")
    public ApiResponse<Map<String, Object>> updateProfile(Authentication authentication,
                                                           @Valid @RequestBody ProfileUpdateRequest dto) {
        User user = userService.updateProfile(authentication.getName(), dto);
        return ApiResponse.success("个人信息更新成功", toSafeUser(user));
    }

    @PutMapping("/me/password")
    public ApiResponse<Void> updatePassword(Authentication authentication,
                                            @Valid @RequestBody PasswordUpdateRequest request) {
        userService.updatePassword(authentication.getName(), request);
        return ApiResponse.success("密码修改成功", null);
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<IPage<User>> listUsers(@RequestParam(defaultValue = "1") int page,
                                              @RequestParam(defaultValue = "10") int size,
                                              @RequestParam(required = false) String keyword) {
        IPage<User> result = userService.listUsers(page, size, keyword);
        result.getRecords().forEach(u -> u.setPassword(null));
        return ApiResponse.success(result);
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Void> createUser(@Valid @RequestBody UserDTO dto) {
        userService.createUser(dto);
        return ApiResponse.success("用户创建成功", null);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Void> updateUser(@PathVariable Long id, @Valid @RequestBody UserDTO dto,
                                        Authentication authentication) {
        userService.updateUser(id, dto, authentication.getName());
        return ApiResponse.success("用户更新成功", null);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Void> deleteUser(@PathVariable Long id, Authentication authentication) {
        userService.deleteUser(id, authentication.getName());
        return ApiResponse.success("用户删除成功", null);
    }

    private Map<String, Object> toSafeUser(User user) {
        Map<String, Object> map = new HashMap<>();
        map.put("id", user.getId());
        map.put("username", user.getUsername());
        map.put("nickname", user.getNickname());
        map.put("email", user.getEmail());
        map.put("phone", user.getPhone());
        map.put("avatar", user.getAvatar());
        map.put("role", user.getRole());
        map.put("status", user.getStatus());
        map.put("createdAt", user.getCreatedAt());
        return map;
    }
}
