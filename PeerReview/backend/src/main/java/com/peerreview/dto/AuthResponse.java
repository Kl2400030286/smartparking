package com.peerreview.dto;

import com.peerreview.entity.User;

public class AuthResponse {
    private User user;
    private String error;
    private String token;

    public AuthResponse(User user, String error) {
        this.user = user;
        this.error = error;
    }

    public AuthResponse(User user, String error, String token) {
        this.user = user;
        this.error = error;
        this.token = token;
    }

    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }
    public String getError() { return error; }
    public void setError(String error) { this.error = error; }
    public String getToken() { return token; }
    public void setToken(String token) { this.token = token; }
}
