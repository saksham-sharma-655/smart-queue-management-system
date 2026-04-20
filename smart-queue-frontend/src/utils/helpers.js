export const getStatusBadge = (status) => {
  const map = {
    WAITING:   "badge-waiting",
    CALLED:    "badge-called",
    SERVING:   "badge-serving",
    COMPLETED: "badge-completed",
    CANCELLED: "badge-cancelled",
    SKIPPED:   "badge-skipped",
  };
  return map[status] || "badge-cancelled";
};

export const formatDateTime = (dt) => {
  if (!dt) return "—";
  return new Date(dt).toLocaleString("en-IN", {
    day: "2-digit", month: "short", year: "numeric",
    hour: "2-digit", minute: "2-digit",
  });
};

export const formatTime = (dt) => {
  if (!dt) return "—";
  return new Date(dt).toLocaleTimeString("en-IN", {
    hour: "2-digit", minute: "2-digit",
  });
};

export const getErrorMessage = (err) => {
  if (err.response?.data?.message) return err.response.data.message;
  if (err.response?.data?.data) {
    const errs = Object.values(err.response.data.data);
    if (errs.length) return errs.join(", ");
  }
  return "Something went wrong. Please try again.";
};
