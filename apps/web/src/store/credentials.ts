import { create } from "zustand";

interface CredentialFormState {
  selectedPlatform: string;
  title: string;
  formData: Record<string, string>;
  setSelectedPlatform: (platform: string) => void;
  setTitle: (title: string) => void;
  setFormData: (data: Record<string, string>) => void;
  updateFormField: (key: string, value: string) => void;
  resetForm: () => void;
}

export const useCredentialFormStore = create<CredentialFormState>(
  (set, get) => ({
    selectedPlatform: "",
    title: "",
    formData: {},
    setSelectedPlatform: (platform) => {
      set({ selectedPlatform: platform, formData: {} });
    },
    setTitle: (title) => set({ title }),
    setFormData: (data) => set({ formData: data }),
    updateFormField: (key, value) => {
      const { formData } = get();
      set({ formData: { ...formData, [key]: value } });
    },
    resetForm: () => set({ selectedPlatform: "", title: "", formData: {} }),
  }),
);
