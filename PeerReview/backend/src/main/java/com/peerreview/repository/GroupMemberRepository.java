package com.peerreview.repository;

import com.peerreview.entity.GroupMember;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.Optional;

public interface GroupMemberRepository extends JpaRepository<GroupMember, String> {
    List<GroupMember> findByGroupId(String groupId);
    Optional<GroupMember> findByGroupIdAndUserId(String groupId, String userId);
    
    @Transactional
    void deleteByGroupIdAndUserId(String groupId, String userId);
}
