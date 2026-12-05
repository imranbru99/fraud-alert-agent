const NOTICES: Record<string, string> = {
  saved: "Saved.",
  created: "Alert logged. ALERT_OPEN wrote the three checklist rows.",
  deleted: "Removed from the desk.",
  "checklist-off": "checklistEnabled is off, so the checklist was not changed. Turn the flag on in admin settings, then retry the job.",
  "checklist-complete": "All three checklist rows are done. The alert is closed.",
  read: "Notification marked read.",
  "read-all": "Notifications marked read.",
  ran: "Due jobs finished. ALERT_OPEN writes the three checklist rows when checklistEnabled is on.",
  queued: "An ALERT_OPEN job is queued. Run it here or with npm run jobs.",
  contact: "Message received. This desk stores it locally and does not email a reply.",
  password: "Password updated.",
  "own-alert": "That alert belongs to another account.",
  "last-admin": "The last admin account cannot be removed or demoted.",
  self: "You cannot delete the account you are signed in with.",
  "system-role": "Built-in roles can be edited by an admin, but they cannot be deleted.",
  "role-busy": "That role still has people assigned. Move them first.",
  forbidden: "You do not have permission for that change.",
};

export function noticeText(code?: string) {
  if (!code) return undefined;
  return NOTICES[code];
}
