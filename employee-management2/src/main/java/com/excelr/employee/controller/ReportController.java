package com.excelr.employee.controller;

import com.excelr.employee.entity.ReportDTO;
import com.excelr.employee.service.ReportService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/reports")
@CrossOrigin(origins = {
        "http://localhost:5173",
        "http://localhost:5174",
        "http://localhost:5175",
        "http://localhost:5176"
})
public class ReportController {

    private final ReportService reportService;

    public ReportController(ReportService reportService) {
        this.reportService = reportService;
    }

    // =====================================================
    // GET COMPLETE REPORT
    // =====================================================

    @GetMapping
    public ResponseEntity<ReportDTO> getReport() {

        ReportDTO report = reportService.generateReport();

        return ResponseEntity.ok(report);
    }
}