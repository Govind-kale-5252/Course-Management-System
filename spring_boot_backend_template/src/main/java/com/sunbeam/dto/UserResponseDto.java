package com.sunbeam.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class UserResponseDto {

	private Long userId;
    private String name;
    private String email;
    private LocalDate dateOfBirth;
    private String gender;
    private String mobile;
    private String location;
    private String status;

    private Long roleId;
    private String roleName;

    private Long deptId;
    private String deptName;
    
    private LocalDateTime createdAt;
}
