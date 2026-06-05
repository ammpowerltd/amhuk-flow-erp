import { useState } from "react";
import { Modal } from "./Modal";
import { Field, Input } from "./FormFields";
import { Button } from "./Button";
import { useToast } from "./Toast";

export function ProfileModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [loading, setLoading] = useState(false);
  const toast = useToast();
  
  const handleSave = async () => {
    setLoading(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    toast.success("Profile updated successfully!");
    setLoading(false);
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title="Profile" size="sm">
      <div className="space-y-4">
        <div className="flex justify-center">
            <div className="h-20 w-20 rounded-full bg-slate-900 text-white flex items-center justify-center text-2xl font-bold">AM</div>
        </div>
        <Field label="Name"><Input defaultValue="Admin User" /></Field>
        <Field label="Email"><Input defaultValue="admin@amhuk.com" /></Field>
        <Field label="Role"><Input defaultValue="Super Admin" disabled /></Field>
        <Field label="Phone"><Input defaultValue="+91 98765 43210" /></Field>
        <Button onClick={handleSave} className="w-full" disabled={loading}>
            {loading ? "Saving..." : "Save Changes"}
        </Button>
      </div>
    </Modal>
  );
}

export function ChangePasswordModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [loading, setLoading] = useState(false);
  const toast = useToast();
  
  const handleSave = async () => {
    setLoading(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    toast.success("Password changed successfully!");
    setLoading(false);
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title="Change Password" size="sm">
      <div className="space-y-4">
        <Field label="Current Password"><Input type="password" /></Field>
        <Field label="New Password"><Input type="password" /></Field>
        <Field label="Confirm Password"><Input type="password" /></Field>
        <Button onClick={handleSave} className="w-full" disabled={loading}>
            {loading ? "Updating..." : "Update Password"}
        </Button>
      </div>
    </Modal>
  );
}
