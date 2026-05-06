package com.sunbeam.dto;

import java.time.LocalDateTime;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CourseResponseDto {

    private Long courseId;
    private String code;
    private String name;

    private Long teacherId;
    private String teacherName;

    private Long departmentId;
    private String departmentName;
    
    private LocalDateTime createdAt;
    
}
