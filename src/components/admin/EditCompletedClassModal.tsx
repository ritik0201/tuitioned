"use client";

import React, { useState, useEffect } from "react";
import {
  Modal,
  Box,
  Typography,
  TextField,
  Button,
  CircularProgress,
  Alert,
  Chip,
  IconButton,
  Divider,
  FormControlLabel,
  Checkbox,
} from "@mui/material";
import {
  Activity,
  Calendar,
  Clock,
  Download,
  FileText,
  Trash2,
  Upload,
  X,
  Check,
  AlertTriangle,
} from "lucide-react";
import { toast } from "sonner";

export interface CompletedClassItem {
  _id: string;
  topic: string;
  duration?: number;
  completedAt: string;
  homeworkFile?: string;
  homeworkAssigned?: string;
}

interface EditCompletedClassModalProps {
  open: boolean;
  onClose: () => void;
  completedClass: CompletedClassItem | null;
  onUpdateSuccess: (updated: CompletedClassItem) => void;
  onDeleteSuccess?: (deletedId: string, restoredClass?: boolean) => void;
}

const modalStyle = {
  position: "absolute" as "absolute",
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  width: { xs: "95%", sm: 580 },
  bgcolor: "background.paper",
  borderRadius: 4,
  boxShadow: 24,
  p: { xs: 2.5, sm: 3.5 },
  maxHeight: "90vh",
  overflowY: "auto",
  border: "1px solid",
  borderColor: "divider",
};

const DURATION_PRESETS = [
  { label: "0m (Rescheduled)", value: 0 },
  { label: "30m (0.5h)", value: 30 },
  { label: "45m", value: 45 },
  { label: "60m (1h)", value: 60 },
  { label: "90m (1.5h)", value: 90 },
  { label: "120m (2h)", value: 120 },
];

export default function EditCompletedClassModal({
  open,
  onClose,
  completedClass,
  onUpdateSuccess,
  onDeleteSuccess,
}: EditCompletedClassModalProps) {
  const [topic, setTopic] = useState("");
  const [duration, setDuration] = useState<number | string>(60);
  const [completedAt, setCompletedAt] = useState("");
  const [homeworkAssigned, setHomeworkAssigned] = useState("");
  const [currentFileUrl, setCurrentFileUrl] = useState<string | null>(null);
  const [newFile, setNewFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Delete state
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [restoreClassOnDelete, setRestoreClassOnDelete] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (completedClass) {
      setTopic(completedClass.topic || "");
      setDuration(completedClass.duration ?? 60);
      setHomeworkAssigned(completedClass.homeworkAssigned || "");
      setCurrentFileUrl(completedClass.homeworkFile || null);
      setNewFile(null);
      setError(null);
      setShowDeleteConfirm(false);
      setRestoreClassOnDelete(true);

      if (completedClass.completedAt) {
        try {
          const dateObj = new Date(completedClass.completedAt);
          const yyyy = dateObj.getFullYear();
          const mm = String(dateObj.getMonth() + 1).padStart(2, "0");
          const dd = String(dateObj.getDate()).padStart(2, "0");
          setCompletedAt(`${yyyy}-${mm}-${dd}`);
        } catch {
          setCompletedAt(new Date().toISOString().split("T")[0]);
        }
      } else {
        setCompletedAt(new Date().toISOString().split("T")[0]);
      }
    }
  }, [completedClass, open]);

  if (!completedClass) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) {
      setError("Please provide a topic name.");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      let res: Response;

      if (newFile) {
        // Submit using FormData
        const formData = new FormData();
        formData.append("topic", topic.trim());
        formData.append("duration", String(duration));
        formData.append("completedAt", completedAt);
        formData.append("homeworkAssigned", homeworkAssigned.trim());
        formData.append("homeworkFile", newFile);

        res = await fetch(`/api/completed-classes/${completedClass._id}`, {
          method: "PUT",
          body: formData,
        });
      } else {
        // Submit using JSON
        const payload = {
          topic: topic.trim(),
          duration: Number(duration),
          completedAt,
          homeworkAssigned: homeworkAssigned.trim(),
          homeworkFile: currentFileUrl || "",
        };

        res = await fetch(`/api/completed-classes/${completedClass._id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      }

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to update session log.");
      }

      toast.success("Completed session history updated successfully!");
      onUpdateSuccess(data.completedClass);
      onClose();
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    setError(null);

    try {
      const res = await fetch(
        `/api/completed-classes/${completedClass._id}?restoreClass=${restoreClassOnDelete}`,
        {
          method: "DELETE",
        }
      );

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to delete session history.");
      }

      toast.success(
        restoreClassOnDelete
          ? "Session deleted and 1 class restored to student balance!"
          : "Session deleted successfully!"
      );

      if (onDeleteSuccess) {
        onDeleteSuccess(completedClass._id, restoreClassOnDelete);
      }
      onClose();
    } catch (err: any) {
      setError(err.message || "Failed to delete session.");
    } finally {
      setIsDeleting(false);
    }
  };

  const durationHours = duration !== "" && !isNaN(Number(duration))
    ? (Number(duration) / 60).toFixed(Number(duration) % 60 === 0 ? 0 : 1)
    : 0;

  return (
    <Modal open={open} onClose={onClose}>
      <Box sx={modalStyle} component="form" onSubmit={handleSubmit}>
        {/* Header */}
        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 2.5 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
            <Box
              sx={{
                p: 1.25,
                borderRadius: 2,
                bgcolor: "rgba(99, 102, 241, 0.12)",
                color: "#6366f1",
                display: "flex",
              }}
            >
              <Activity size={20} />
            </Box>
            <Box>
              <Typography variant="h6" fontWeight="800" sx={{ color: "text.primary", lineHeight: 1.2 }}>
                Edit Session History
              </Typography>
              <Typography variant="caption" sx={{ color: "text.secondary" }}>
                Update topic name, duration, date, or homework for this session log
              </Typography>
            </Box>
          </Box>
          <IconButton size="small" onClick={onClose} sx={{ color: "text.secondary" }}>
            <X size={18} />
          </IconButton>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 2.5, borderRadius: 2 }}>
            {error}
          </Alert>
        )}

        {/* Topic Input */}
        <Box sx={{ mb: 2.5 }}>
          <TextField
            label="Topic Name"
            placeholder="e.g. Exponent, Geometry, Algebra"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            required
            fullWidth
            size="small"
          />
        </Box>

        {/* Date and Duration Row */}
        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 2, mb: 2 }}>
          <TextField
            label="Session Date"
            type="date"
            value={completedAt}
            onChange={(e) => setCompletedAt(e.target.value)}
            required
            fullWidth
            size="small"
            InputLabelProps={{ shrink: true }}
          />

          <TextField
            label="Duration (in minutes)"
            type="number"
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
            fullWidth
            size="small"
            inputProps={{ min: 0, step: 5 }}
            helperText={`${durationHours} hours (${duration || 0} mins)`}
          />
        </Box>

        {/* Duration Quick Presets */}
        <Box sx={{ mb: 2.5 }}>
          <Typography variant="caption" fontWeight="700" sx={{ color: "text.secondary", display: "block", mb: 0.75 }}>
            Quick Duration Presets:
          </Typography>
          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.75 }}>
            {DURATION_PRESETS.map((p) => {
              const isSelected = Number(duration) === p.value;
              return (
                <Chip
                  key={p.value}
                  label={p.label}
                  size="small"
                  clickable
                  onClick={() => setDuration(p.value)}
                  sx={{
                    fontWeight: 700,
                    fontSize: "0.72rem",
                    bgcolor: isSelected ? "primary.main" : "action.hover",
                    color: isSelected ? "#ffffff" : "text.primary",
                    border: "1px solid",
                    borderColor: isSelected ? "primary.main" : "divider",
                    "&:hover": {
                      bgcolor: isSelected ? "primary.dark" : "action.selected",
                    },
                  }}
                />
              );
            })}
          </Box>
        </Box>

        {/* Homework File Section */}
        <Box sx={{ mb: 2.5, p: 2, borderRadius: 2.5, bgcolor: "action.hover", border: "1px solid", borderColor: "divider" }}>
          <Typography variant="caption" fontWeight="700" sx={{ color: "text.primary", display: "block", mb: 1 }}>
            Homework / Session Attachment:
          </Typography>

          {currentFileUrl && !newFile && (
            <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 1, mb: 1.5, p: 1, borderRadius: 1.5, bgcolor: "background.paper", border: "1px solid", borderColor: "divider" }}>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1, minWidth: 0 }}>
                <FileText size={16} className="text-indigo-500 flex-shrink-0" />
                <Typography variant="caption" fontWeight="600" noWrap sx={{ color: "text.primary" }}>
                  Attached File
                </Typography>
              </Box>
              <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                <Button
                  size="small"
                  href={currentFileUrl}
                  target="_blank"
                  className="h-7 px-2 text-xs font-bold text-indigo-600 hover:bg-indigo-50"
                >
                  <Download size={13} className="mr-1" /> View
                </Button>
                <IconButton
                  size="small"
                  onClick={() => setCurrentFileUrl(null)}
                  title="Remove file"
                  sx={{ color: "error.main", p: 0.5 }}
                >
                  <Trash2 size={14} />
                </IconButton>
              </Box>
            </Box>
          )}

          {newFile && (
            <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 1, mb: 1.5, p: 1, borderRadius: 1.5, bgcolor: "background.paper", border: "1px solid", borderColor: "divider" }}>
              <Typography variant="caption" fontWeight="600" noWrap sx={{ color: "success.main" }}>
                New file selected: {newFile.name}
              </Typography>
              <IconButton size="small" onClick={() => setNewFile(null)} sx={{ p: 0.5 }}>
                <X size={14} />
              </IconButton>
            </Box>
          )}

          <div>
            <label className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/60 dark:hover:bg-indigo-900/60 rounded-xl cursor-pointer border border-indigo-200 dark:border-indigo-800 transition-colors">
              <Upload size={13} />
              {currentFileUrl || newFile ? "Replace Attachment" : "Upload File"}
              <input
                type="file"
                className="hidden"
                onChange={(e) => {
                  if (e.target.files && e.target.files[0]) {
                    setNewFile(e.target.files[0]);
                  }
                }}
              />
            </label>
          </div>
        </Box>

        {/* Homework / Teacher Notes */}
        <Box sx={{ mb: 3 }}>
          <TextField
            label="Homework Details / Session Notes (Optional)"
            multiline
            rows={2}
            value={homeworkAssigned}
            onChange={(e) => setHomeworkAssigned(e.target.value)}
            fullWidth
            size="small"
            placeholder="Details or notes on what was assigned..."
          />
        </Box>

        {/* Delete Confirmation Box */}
        {showDeleteConfirm && (
          <Box
            sx={{
              p: 2,
              mb: 3,
              borderRadius: 2.5,
              bgcolor: "rgba(239, 68, 68, 0.08)",
              border: "1px solid",
              borderColor: "error.main",
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1, color: "error.main" }}>
              <AlertTriangle size={18} />
              <Typography variant="subtitle2" fontWeight="800">
                Are you sure you want to delete this session?
              </Typography>
            </Box>
            <Typography variant="caption" sx={{ color: "text.secondary", display: "block", mb: 1.5 }}>
              This action cannot be undone. You can also restore 1 session back to the student&apos;s available balance.
            </Typography>

            <FormControlLabel
              control={
                <Checkbox
                  checked={restoreClassOnDelete}
                  onChange={(e) => setRestoreClassOnDelete(e.target.checked)}
                  size="small"
                  color="primary"
                />
              }
              label={
                <Typography variant="caption" fontWeight="700" sx={{ color: "text.primary" }}>
                  Restore 1 class back to student&apos;s available sessions
                </Typography>
              }
              sx={{ mb: 1.5, display: "block" }}
            />

            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
              <Button
                type="button"
                variant="outlined"
                size="small"
                onClick={() => setShowDeleteConfirm(false)}
                disabled={isDeleting}
                sx={{ textTransform: "none", fontWeight: 700, borderRadius: 2 }}
              >
                No, Keep Session
              </Button>
              <Button
                type="button"
                variant="contained"
                size="small"
                onClick={handleDelete}
                disabled={isDeleting}
                sx={{
                  textTransform: "none",
                  fontWeight: 700,
                  borderRadius: 2,
                  bgcolor: "error.main",
                  "&:hover": { bgcolor: "error.dark" },
                }}
              >
                {isDeleting ? "Deleting..." : "Yes, Delete Session"}
              </Button>
            </Box>
          </Box>
        )}

        {/* Action Buttons */}
        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", pt: 2, borderTop: "1px solid", borderColor: "divider" }}>
          {!showDeleteConfirm ? (
            <Button
              type="button"
              variant="text"
              size="small"
              onClick={() => setShowDeleteConfirm(true)}
              disabled={isSubmitting}
              sx={{
                color: "error.main",
                textTransform: "none",
                fontWeight: 700,
                fontSize: "0.78rem",
                display: "flex",
                alignItems: "center",
                gap: 0.5,
                "&:hover": { bgcolor: "rgba(239, 68, 68, 0.08)" },
              }}
            >
              <Trash2 size={14} /> Delete Session
            </Button>
          ) : (
            <div />
          )}

          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
            <Button
              type="button"
              variant="outlined"
              size="small"
              onClick={onClose}
              disabled={isSubmitting || isDeleting}
              sx={{ borderRadius: 2, textTransform: "none", fontWeight: 700 }}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="contained"
              size="small"
              disabled={isSubmitting || isDeleting}
              sx={{
                borderRadius: 2,
                textTransform: "none",
                fontWeight: 800,
                bgcolor: "primary.main",
                minWidth: 120,
              }}
            >
              {isSubmitting ? (
                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                  <CircularProgress size={16} color="inherit" /> Saving...
                </Box>
              ) : (
                "Save Changes"
              )}
            </Button>
          </Box>
        </Box>
      </Box>
    </Modal>
  );
}
