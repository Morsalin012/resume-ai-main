// main page
"use client";

import { Icon } from "@/components/common";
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
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  useRetrieveUserProfileQuery,
  useUpdateUserProfileMutation,
  type User,
  type UserProfile,
} from "@/redux/features/authApiSlice";
import { useAppSelector } from "@/redux/hooks";
import { getApiErrorMessage } from "@/lib/api-error";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "react-toastify";

const EditPage = () => {
  const u = useAppSelector((state) => state.auth.user);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [form, setForm] = useState({
    title: "",
    bio: "",
    location: "",
    website: "",
  });
  const [updateUserProfile, { isLoading: isSaving }] =
    useUpdateUserProfileMutation();

  const { data, error, isLoading, isSuccess } = useRetrieveUserProfileQuery(
    u?.id
  );

  useEffect(() => {
    if (isSuccess) {
      setUser(data.user);
      setProfile(data.profile);
      setForm({
        title: data.profile.title || "",
        bio: data.profile.bio || "",
        location: data.profile.location || "",
        website: data.profile.website || "",
      });
    }
  }, [isSuccess, data]);

  if (isLoading) return <div>Loading...</div>;

  if (error) {
    return (
      <div
        role="alert"
        className="mx-auto max-w-2xl rounded-lg border p-6 text-center"
      >
        <h1 className="mb-2 text-2xl font-semibold">Profile editing unavailable</h1>
        <p className="text-gray-600">
          Your profile could not be loaded. Check the local API and try again.
        </p>
      </div>
    );
  }

  if (!user || !profile) return <div>User not found</div>;

  const handleProfileUpdate = (profile: UserProfile) => {
    setProfile(profile);
  };

  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    try {
      const result = await updateUserProfile({ profile: form }).unwrap();
      setProfile(result.profile);
      toast.success("Profile saved.");
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Unable to save profile."));
    }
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

  return (
    <div className="p-3">
      <form
        onSubmit={handleSave}
        className="mb-6 grid gap-4 rounded-lg border p-4 md:grid-cols-2"
      >
        <h2 className="text-xl font-semibold md:col-span-2">
          Basic profile details
        </h2>
        <label className="grid gap-1 text-sm font-medium">
          Professional title
          <Input
            value={form.title}
            maxLength={2000}
            onChange={(event) =>
              setForm({ ...form, title: event.target.value })
            }
          />
        </label>
        <label className="grid gap-1 text-sm font-medium">
          Location
          <Input
            value={form.location}
            maxLength={2000}
            onChange={(event) =>
              setForm({ ...form, location: event.target.value })
            }
          />
        </label>
        <label className="grid gap-1 text-sm font-medium">
          Website
          <Input
            value={form.website}
            maxLength={2000}
            onChange={(event) =>
              setForm({ ...form, website: event.target.value })
            }
          />
        </label>
        <label className="grid gap-1 text-sm font-medium md:col-span-2">
          Bio
          <Textarea
            value={form.bio}
            maxLength={2000}
            onChange={(event) => setForm({ ...form, bio: event.target.value })}
          />
        </label>
        <Button type="submit" disabled={isSaving} className="md:col-span-2">
          {isSaving ? "Saving..." : "Save profile"}
        </Button>
      </form>
      <Header
        user={user}
        bio={bio}
        title={title}
        className="mb-5"
        onProfileUpdate={handleProfileUpdate}
        isEditPage={false}
      />
      <div className="grid grid-cols-4 w-full gap-8">
        <div className="col-span-1">
          <Contact
            location={location}
            phoneNumbers={phone_numbers}
            socialMedia={social_media}
            website={website}
            editable
          />
          {languages && languages.length > 0 && (
            <Languages languages={languages} className="mt-8" editable />
          )}

          {interests && interests.length > 0 && (
            <>
              <h2 className="text-2xl font-bold mb-2 flex justify-between items-center">
                Interests <Icon type="add" />{" "}
              </h2>
              <ul className="list-disc list-inside mb-3">
                {interests?.map((interest, index) => (
                  <li key={index} className="flex justify-between">
                    {interest.name}{" "}
                    <span className="flex gap-1">
                      <Icon type="edit" />
                      <Icon type="delete" />
                    </span>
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
          {experiences && experiences.length > 0 && (
            <Experiences experiences={experiences} editable />
          )}

          {educations && educations.length > 0 && (
            <Education educations={educations} editable />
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

export default EditPage;
