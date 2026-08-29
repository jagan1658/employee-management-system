package com.excelr.employee.repository;

import com.excelr.employee.entity.Announcement;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AnnouncementRepository extends JpaRepository<Announcement, Long> {

    // Published announcements for employees and managers
    List<Announcement> findByPublishedTrueOrderByCreatedAtDesc();

    // Unpublished announcements for admin
    List<Announcement> findByPublishedFalseOrderByCreatedAtDesc();

    // Announcements created by a particular user
    List<Announcement> findByCreatedByIdOrderByCreatedAtDesc(Long userId);

    // Count published announcements
    long countByPublishedTrue();

    // Count unpublished announcements
    long countByPublishedFalse();
}