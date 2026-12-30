import Notification from "../models/Notification.js";
import User from "../models/User.js";

// Create notification for one user
export const createNotification = async ({
  recipient,
  recipientRole,
  title,
  message,
  type = "general",
  link = "",
}) => {
  try {
    if (!recipient || !recipientRole || !title || !message) {
      console.error("Notification: Required fields missing.");
      return null;
    }

    const notification = await Notification.create({
      recipient,
      recipientRole,
      title,
      message,
      type,
      link,
    });

    return notification;
  } catch (error) {
    console.error("Notification creation failed:", error.message);
    return null;
  }
};

// Send notification to all admins
export const notifyAdmins = async ({
  title,
  message,
  type = "general",
  link = "/admin",
}) => {
  try {
    const admins = await User.find({ role: "admin" }).select("_id");

    if (!admins.length) return [];

    const notifications = await Notification.insertMany(
      admins.map((admin) => ({
        recipient: admin._id,
        recipientRole: "admin",
        title,
        message,
        type,
        link,
      }))
    );

    return notifications;
  } catch (error) {
    console.error("Admin notification failed:", error.message);
    return [];
  }
};