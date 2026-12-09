package com.peerreview.controller;

import com.peerreview.entity.Submission;
import com.peerreview.service.SubmissionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/submissions")
public class SubmissionController {

    @Autowired
    private SubmissionService submissionService;

    @GetMapping("/assignment/{assignmentId}")
    public ResponseEntity<?> getSubmissionsByAssignment(@PathVariable String assignmentId) {
        try {
            return ResponseEntity.ok(submissionService.getSubmissionsByAssignment(assignmentId));
        } catch (Exception e) {
            return ResponseEntity.status(500).body("Error: " + e.getMessage());
        }
    }

    @PostMapping
    public ResponseEntity<?> createSubmission(@RequestBody Submission submission) {
        try {
            return ResponseEntity.ok(submissionService.createSubmission(submission));
        } catch (Exception e) {
            return ResponseEntity.status(500).body("Error: " + e.getMessage());
        }
    }
}
