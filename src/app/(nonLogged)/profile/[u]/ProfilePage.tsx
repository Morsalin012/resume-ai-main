// main page
"use client";

import {
  Achievements,
  Certifications,
  Contact,
  Education,
  Experiences,
  Header,
  Languages,
  Projects,
  Skills,
} from "@/components/profiles";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  useRetrieveUserProfileQuery,
  type User,
  type UserProfile,
} from "@/redux/features/authApiSlice";
import { useEffect, useState } from "react";

const ProfilePage = ({ params }: { params: { u: string } }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);

  const { data, error, isLoading, isSuccess } = useRetrieveUserProfileQuery(
    params.u
  );

  useEffect(() => {
    if (isSuccess) {
      setUser(data.user);
      setProfile(data.profile);
    }
  }, [isSuccess, data]);

  if (isLoading) return <div>Loading...</div>;

  if (error) {
    return (
      <div
        role="alert"
        className="mx-auto max-w-2xl rounded-lg border p-6 text-center"
      >
        <h1 className="mb-2 text-2xl font-semibold">Profile unavailable</h1>
        <p className="text-gray-600">
          This profile could not be loaded. Check the local API and try again.
        </p>
      </div>
    );
  }

  if (!user || !profile) return <div>User not found</div>;

  const handleProfileUpdate = (profile: UserProfile) => {
    setProfile(profile);
  };

  const {
    title,
    bio,
    location,
    website,
    phone_numbers,
    social_media,
    experiences,
    educations,
    skills,
    languages,
    interests,
    projects,
    certifications,
    achievements,
  } = profile;
  const hasProfileContent = Boolean(
    title ||
      bio ||
      location ||
      website ||
      phone_numbers?.length ||
      Object.values(social_media || {}).some(Boolean) ||
      experiences?.length ||
      educations?.length ||
      skills?.length ||
      languages?.length ||
      interests?.length ||
      projects?.length ||
      certifications?.length ||
      achievements?.length
  );

  return (
    <div className="p-3">
      <Header
        user={user}
        bio={bio}
        title={title}
        className="mb-5"
        onProfileUpdate={handleProfileUpdate}
      />
      <div className="grid grid-cols-4 w-full gap-8">
        <div className="col-span-1">
          <Contact
            location={location}
            phoneNumbers={phone_numbers}
            socialMedia={social_media}
            website={website}
          />
          {languages && languages.length > 0 && (
            <Languages languages={languages} className="mt-8" />
          )}

          {interests && interests.length > 0 && (
            <>
              <h2 className="text-2xl font-bold mb-2">Interests</h2>
              <ul className="list-disc list-inside mb-3">
                {interests?.map((interest, index) => (
                  <li key={index} className="mb-2">
                    {interest.name}
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>

        <ScrollArea
          autoFocus
          type="none"
          className="col-span-3 h-[580px] flex flex-col"
        >
          {!hasProfileContent && (
            <p className="rounded-lg border border-dashed p-6 text-center text-gray-600">
              This profile has not been filled out yet.
            </p>
          )}
          {experiences && experiences.length > 0 && (
            <Experiences experiences={experiences} />
          )}

          {educations && educations.length > 0 && (
            <Education educations={educations} />
          )}

          {skills && skills.length > 0 && <Skills skills={skills} />}

          {projects && projects.length > 0 && <Projects projects={projects} />}

          {certifications && certifications.length > 0 && (
            <Certifications certifications={certifications} />
          )}

          {achievements && achievements.length > 0 && (
            <Achievements achievements={achievements} />
          )}
        </ScrollArea>
      </div>
    </div>
  );
};

export default ProfilePage;
