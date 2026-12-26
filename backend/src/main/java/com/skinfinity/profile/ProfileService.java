package com.skinfinity.profile;

import com.skinfinity.common.ApiException;
import com.skinfinity.common.dto.ProfileDto;
import com.skinfinity.user.User;
import com.skinfinity.user.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ProfileService {

    private final ProfileRepository profileRepository;
    private final UserRepository userRepository;

    public ProfileService(ProfileRepository profileRepository, UserRepository userRepository) {
        this.profileRepository = profileRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public ProfileDto getProfile(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> ApiException.notFound("User not found"));

        Profile profile = profileRepository.findById(user.getId()).orElseGet(() -> {
            // Lazily create a profile row for accounts created before profiles existed
            Profile newProfile = Profile.builder()
                    .user(user)
                    .fullName(user.getFullName())
                    .skinType(user.getSkinType())
                    .build();
            return profileRepository.save(newProfile);
        });

        return ProfileDto.from(profile);
    }

    @Transactional
    public ProfileDto updateProfile(String email, UpdateProfileRequest request) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> ApiException.notFound("User not found"));

        Profile profile = profileRepository.findById(user.getId())
                .orElseGet(() -> Profile.builder().user(user).build());

        profile.setFullName(request.fullName().trim());
        profile.setSkinType(request.skinType().trim().toLowerCase());

        user.setFullName(profile.getFullName());
        user.setSkinType(profile.getSkinType());

        userRepository.save(user);
        profileRepository.save(profile);

        return ProfileDto.from(profile);
    }
}
