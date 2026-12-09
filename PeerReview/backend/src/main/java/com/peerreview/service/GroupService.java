package com.peerreview.service;

import com.peerreview.entity.Group;
import com.peerreview.entity.GroupMember;
import com.peerreview.repository.GroupMemberRepository;
import com.peerreview.repository.GroupRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class GroupService {

    @Autowired
    private GroupRepository groupRepository;

    @Autowired
    private GroupMemberRepository groupMemberRepository;

    public List<Group> getGroupsBySubject(String subjectId) {
        return groupRepository.findBySubjectId(subjectId);
    }

    public List<GroupMember> getGroupMembers(String groupId) {
        return groupMemberRepository.findByGroupId(groupId);
    }

    public GroupMember joinGroup(String groupId, String userId) throws Exception {
        if (groupMemberRepository.findByGroupIdAndUserId(groupId, userId).isPresent()) {
            throw new Exception("Already a member");
        }
        GroupMember member = new GroupMember();
        member.setGroupId(groupId);
        member.setUserId(userId);
        return groupMemberRepository.save(member);
    }

    public void leaveGroup(String groupId, String userId) {
        groupMemberRepository.deleteByGroupIdAndUserId(groupId, userId);
    }

    public Group createGroup(Group group) {
        return groupRepository.save(group);
    }
}
