// BuildProfileFromCV
"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useBuildProfileMutation } from "@/redux/features/cvApiSlice";
import { getApiErrorMessage } from "@/lib/api-error";
import {
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import { toast } from "react-toastify";
import type { UserProfile } from "@/redux/features/authApiSlice";

export default function BuildProfileFromCV({
  onProfileUpdate,
}: {
  onProfileUpdate?: (profile: UserProfile) => void;
}) {
  const [buildProfile, { isLoading }] = useBuildProfileMutation();

  const [open, setOpen] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    setFile(event.target.files?.[0] ?? null);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!file) return;

    try {
      const response = await buildProfile({ pdf_file: file }).unwrap();
      toast.success("Profile created successfully.");
      setOpen(false);
      setFile(null);

      if (onProfileUpdate) {
        onProfileUpdate(response.profile);
      }
    } catch (error) {
      toast.error(
        getApiErrorMessage(error, "Unable to process this CV. Please try again.")
      );
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="mx-4 hover:bg-sky-100">
          Build Profile with CV
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Build profile from CV</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Input
            type="file"
            accept="application/pdf,.pdf"
            onChange={handleFileChange}
          />
          <p className="text-sm text-gray-600">
            Scanned pages are OCRed locally in English; the first OCR run
            downloads the language model. Only extracted text is sent to
            OpenRouter, and your API key stays on the server.
          </p>
          <Button
            type="submit"
            disabled={!file || isLoading}
            className="w-full bg-sky-600 hover:bg-sky-700"
          >
            {isLoading ? "Uploading..." : "Upload File"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
