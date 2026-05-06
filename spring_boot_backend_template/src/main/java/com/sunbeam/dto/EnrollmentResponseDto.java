package com.sunbeam.dto;

import java.time.LocalDateTime;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class EnrollmentResponseDto {

    private Long enrollId;

    private Long studentId;
    private String studentName;

    private Long courseId;
    private String courseName;

    private LocalDateTime enrolledAt;
}
