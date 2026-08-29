package com.excelr.employee.controller;

import com.excelr.employee.entity.Announcement;
import com.excelr.employee.service.AnnouncementService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/announcements")
@CrossOrigin(
	    origins = {
	        "http://localhost:5173",
	        "http://localhost:5174",
	        "http://localhost:5175",
	        "http://localhost:5176"
	    }
	)
public class AnnouncementController {

    private final AnnouncementService announcementService;

    public AnnouncementController(
            AnnouncementService announcementService) {

        this.announcementService = announcementService;
    }

    // ==========================================
    // CREATE ANNOUNCEMENT
    // ==========================================

    @PostMapping
    public ResponseEntity<Announcement> createAnnouncement(
            @RequestParam Long createdByUserId,
            @RequestBody Announcement announcement) {

        Announcement createdAnnouncement =
                announcementService.createAnnouncement(
                        announcement,
                        createdByUserId
                );

        return new ResponseEntity<>(
                createdAnnouncement,
                HttpStatus.CREATED
        );
    }

    // ==========================================
    // GET ALL ANNOUNCEMENTS
    // ==========================================

    @GetMapping
    public ResponseEntity<List<Announcement>>
    getAllAnnouncements() {

        return ResponseEntity.ok(
                announcementService.getAllAnnouncements()
        );
    }

    // ==========================================
    // GET ANNOUNCEMENT BY ID
    // ==========================================

    @GetMapping("/{id}")
    public ResponseEntity<Announcement> getAnnouncementById(
            @PathVariable Long id) {

        try {

            return ResponseEntity.ok(
                    announcementService.getAnnouncementById(id)
            );

        } catch (RuntimeException e) {

            return ResponseEntity.notFound().build();
        }
    }

    // ==========================================
    // GET PUBLISHED ANNOUNCEMENTS
    // ==========================================

    @GetMapping("/published")
    public ResponseEntity<List<Announcement>>
    getPublishedAnnouncements() {

        return ResponseEntity.ok(
                announcementService
                        .getPublishedAnnouncements()
        );
    }

    // ==========================================
    // GET UNPUBLISHED ANNOUNCEMENTS
    // ==========================================

    @GetMapping("/unpublished")
    public ResponseEntity<List<Announcement>>
    getUnpublishedAnnouncements() {

        return ResponseEntity.ok(
                announcementService
                        .getUnpublishedAnnouncements()
        );
    }

    // ==========================================
    // GET ANNOUNCEMENTS BY CREATOR
    // ==========================================

    @GetMapping("/creator/{userId}")
    public ResponseEntity<List<Announcement>>
    getAnnouncementsByCreator(
            @PathVariable Long userId) {

        return ResponseEntity.ok(
                announcementService
                        .getAnnouncementsByCreator(userId)
        );
    }

    // ==========================================
    // UPDATE ANNOUNCEMENT
    // ==========================================

    @PutMapping("/{id}")
    public ResponseEntity<Announcement> updateAnnouncement(
            @PathVariable Long id,
            @RequestBody Announcement announcement) {

        return ResponseEntity.ok(
                announcementService.updateAnnouncement(
                        id,
                        announcement
                )
        );
    }

    // ==========================================
    // PUBLISH ANNOUNCEMENT
    // ==========================================

    @PutMapping("/{id}/publish")
    public ResponseEntity<Announcement> publishAnnouncement(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                announcementService.publishAnnouncement(id)
        );
    }

    // ==========================================
    // UNPUBLISH ANNOUNCEMENT
    // ==========================================

    @PutMapping("/{id}/unpublish")
    public ResponseEntity<Announcement> unpublishAnnouncement(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                announcementService.unpublishAnnouncement(id)
        );
    }

    // ==========================================
    // DELETE ANNOUNCEMENT
    // ==========================================

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteAnnouncement(
            @PathVariable Long id) {

        announcementService.deleteAnnouncement(id);

        return ResponseEntity.noContent().build();
    }

    // ==========================================
    // PUBLISHED ANNOUNCEMENT COUNT
    // ==========================================

    @GetMapping("/count/published")
    public ResponseEntity<Long>
    getPublishedAnnouncementCount() {

        return ResponseEntity.ok(
                announcementService
                        .getPublishedAnnouncementCount()
        );
    }

    // ==========================================
    // UNPUBLISHED ANNOUNCEMENT COUNT
    // ==========================================

    @GetMapping("/count/unpublished")
    public ResponseEntity<Long>
    getUnpublishedAnnouncementCount() {

        return ResponseEntity.ok(
                announcementService
                        .getUnpublishedAnnouncementCount()
        );
    }
}