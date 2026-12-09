package com.peerreview.repository;

import com.peerreview.entity.Group;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface GroupRepository extends JpaRepository<Group, String> {
    List<Group> findBySubjectId(String subjectId);
}
