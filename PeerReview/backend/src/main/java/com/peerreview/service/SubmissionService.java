package com.peerreview.service;

import com.peerreview.entity.Submission;
import com.peerreview.repository.SubmissionRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class SubmissionService {

    @Autowired
    private SubmissionRepository submissionRepository;

    public List<Submission> getSubmissionsByAssignment(String assignmentId) {
        return submissionRepository.findByAssignmentId(assignmentId);
    }

    public Submission createSubmission(Submission submission) {
        return submissionRepository.save(submission);
    }
}
