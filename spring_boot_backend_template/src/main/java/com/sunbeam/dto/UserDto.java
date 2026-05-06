package com.sunbeam.dto;

import java.time.LocalDate;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class UserDto {

    private String name;
    private String email;
    private String password;
    private LocalDate dateOfBirth;
    private String gender;
    private String mobile;
    private String location;
    private String status;

    private Long roleId;
    private Long deptId;
}
