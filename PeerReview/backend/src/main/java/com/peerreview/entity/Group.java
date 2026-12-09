package com.peerreview.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "groups_table") // 'groups' is often a reserved word in SQL
public class Group {
    @Id
    private String id;

    @Column(nullable = false)
    private String name;

    @Column(name = "max_members")
    private Integer maxMembers;

    @Column(name = "subject_id")
    private String subjectId;

    public Group() {}

    public Group(String id, String name, Integer maxMembers, String subjectId) {
        this.id = id;
        this.name = name;
        this.maxMembers = maxMembers;
        this.subjectId = subjectId;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public Integer getMaxMembers() { return maxMembers; }
    public void setMaxMembers(Integer maxMembers) { this.maxMembers = maxMembers; }
    public String getSubjectId() { return subjectId; }
    public void setSubjectId(String subjectId) { this.subjectId = subjectId; }
}
