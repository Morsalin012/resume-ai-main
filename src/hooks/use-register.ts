import { useRegisterMutation } from "@/redux/features/authApiSlice";
import { useRouter } from "next/navigation";
import { ChangeEvent, FormEvent, useState } from "react";
import { toast } from "react-toastify";

export default function useRegister() {
  const router = useRouter();
  const [register, { isLoading }] = useRegisterMutation();

  const [formData, setFormData] = useState({
    first_name: "",
    last_name: "",
    email: "",
    userName: "",
    password: "",
    re_password: "",
  });

  const { first_name, last_name, email, userName, password, re_password } =
    formData;

  const onChange = (event: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;

    setFormData({ ...formData, [name]: value });
  };

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    register({ first_name, last_name, email, userName, password, re_password })
      .unwrap()
      .then(() => {
        toast.success("Account created. You can now sign in.");
        router.push("/auth/login");
      })
      .catch((error: unknown) => {
        let message = "Failed to register account";

        if (typeof error === "object" && error !== null) {
          if ("status" in error && error.status === "FETCH_ERROR") {
            message = "Unable to reach the API. Check NEXT_PUBLIC_API_BASE_URL.";
          } else if (
            "data" in error &&
            typeof error.data === "object" &&
            error.data !== null &&
            "detail" in error.data &&
            typeof error.data.detail === "string"
          ) {
            message = error.data.detail;
          }
        }

        toast.error(message);
      });
  };

  return {
    first_name,
    last_name,
    email,
    userName,
    password,
    re_password,
    isLoading,
    onChange,
    onSubmit,
  };
}
