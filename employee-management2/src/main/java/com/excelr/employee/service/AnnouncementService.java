package com.excelr.employee.service;

import com.excelr.employee.entity.Announcement;
import com.excelr.employee.entity.User;
import com.excelr.employee.repository.AnnouncementRepository;
import com.excelr.employee.repository.UserRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class AnnouncementService {

    private final AnnouncementRepository announcementRepository;
    private final UserRepository userRepository;

    public AnnouncementService(
            AnnouncementRepository announcementRepository,
            UserRepository userRepository) {

        this.announcementRepository = announcementRepository;
        this.userRepository = userRepository;
    }

    // ==========================================
    // CREATE ANNOUNCEMENT
    // ==========================================

    public Announcement createAnnouncement(
            Announcement announcement,
            Long createdByUserId) {

        User user = getUser(createdByUserId);

        if (announcement.getTitle() == null
                || announcement.getTitle().trim().isEmpty()) {

            throw new RuntimeException(
                    "Announcement title is required"
            );
        }

        if (announcement.getContent() == null
                || announcement.getContent().trim().isEmpty()) {

            throw new RuntimeException(
                    "Announcement content is required"
            );
        }

        announcement.setCreatedBy(user);

        if (announcement.getPublished() == null) {
            announcement.setPublished(false);
        }

        return announcementRepository.save(announcement);
    }

    // ==========================================
    // GET ANNOUNCEMENT BY ID
    // ==========================================

    @Transactional(readOnly = true)
    public Announcement getAnnouncementById(Long id) {

        return announcementRepository.findById(id)
                .orElseThrow(
                        () -> new RuntimeException(
                                "Announcement not found with id: " + id
                        )
                );
    }

    // ==========================================
    // GET ALL ANNOUNCEMENTS
    // ==========================================

    @Transactional(readOnly = true)
    public List<Announcement> getAllAnnouncements() {

        return announcementRepository.findAll();
    }

    // ==========================================
    // GET PUBLISHED ANNOUNCEMENTS
    // ==========================================

    @Transactional(readOnly = true)
    public List<Announcement> getPublishedAnnouncements() {

        return announcementRepository
                .findByPublishedTrueOrderByCreatedAtDesc();
    }

    // ==========================================
    // GET UNPUBLISHED ANNOUNCEMENTS
    // ==========================================

    @Transactional(readOnly = true)
    public List<Announcement> getUnpublishedAnnouncements() {

        return announcementRepository
                .findByPublishedFalseOrderByCreatedAtDesc();
    }

    // ==========================================
    // GET ANNOUNCEMENTS CREATED BY USER
    // ==========================================

    @Transactional(readOnly = true)
    public List<Announcement> getAnnouncementsByCreator(
            Long userId) {

        return announcementRepository
                .findByCreatedByIdOrderByCreatedAtDesc(
                        userId
                );
    }

    // ==========================================
    // UPDATE ANNOUNCEMENT
    // ==========================================

    public Announcement updateAnnouncement(
            Long id,
            Announcement updatedAnnouncement) {

        Announcement announcement = getAnnouncementById(id);

        if (updatedAnnouncement.getTitle() == null
                || updatedAnnouncement.getTitle()
                        .trim()
                        .isEmpty()) {

            throw new RuntimeException(
                    "Announcement title is required"
            );
        }

        if (updatedAnnouncement.getContent() == null
                || updatedAnnouncement.getContent()
                        .trim()
                        .isEmpty()) {

            throw new RuntimeException(
                    "Announcement content is required"
            );
        }

        announcement.setTitle(
                updatedAnnouncement.getTitle()
        );

        announcement.setContent(
                updatedAnnouncement.getContent()
        );

        return announcementRepository.save(announcement);
    }

    // ==========================================
    // PUBLISH ANNOUNCEMENT
    // ==========================================

    public Announcement publishAnnouncement(Long id) {

        Announcement announcement = getAnnouncementById(id);

        announcement.setPublished(true);

        return announcementRepository.save(announcement);
    }

    // ==========================================
    // UNPUBLISH ANNOUNCEMENT
    // ==========================================

    public Announcement unpublishAnnouncement(Long id) {

        Announcement announcement = getAnnouncementById(id);

        announcement.setPublished(false);

        return announcementRepository.save(announcement);
    }

    // ==========================================
    // DELETE ANNOUNCEMENT
    // ==========================================

    public void deleteAnnouncement(Long id) {

        Announcement announcement = getAnnouncementById(id);

        announcementRepository.delete(announcement);
    }

    // ==========================================
    // COUNT PUBLISHED ANNOUNCEMENTS
    // ==========================================

    @Transactional(readOnly = true)
    public long getPublishedAnnouncementCount() {

        return announcementRepository
                .countByPublishedTrue();
    }

    // ==========================================
    // COUNT UNPUBLISHED ANNOUNCEMENTS
    // ==========================================

    @Transactional(readOnly = true)
    public long getUnpublishedAnnouncementCount() {

        return announcementRepository
                .countByPublishedFalse();
    }

    // ==========================================
    // INTERNAL USER LOOKUP
    // ==========================================

    private User getUser(Long userId) {

        return userRepository.findById(userId)
                .orElseThrow(
                        () -> new RuntimeException(
                                "User not found with id: " + userId
                        )
                );
    }
}