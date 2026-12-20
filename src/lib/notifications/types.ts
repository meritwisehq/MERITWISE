export type EdgeNotificationCategory = "offer" | "course" | "announcement";
export type EdgeNotificationActionType = "none" | "link" | "copy_coupon";
export type EdgeNotificationAudience =
  | "all"
  | "signed_out"
  | "authenticated"
  | "no_purchases"
  | "enrolled"
  | "selected_courses"
  | "completed_courses"
  | "coupon_eligible";
export type EdgeNotificationStatus =
  | "draft"
  | "scheduled"
  | "published"
  | "paused"
  | "expired"
  | "archived";

export interface EdgeNotificationPublicItem {
  id: string;
  version: number;
  category: EdgeNotificationCategory;
  label: string;
  title: string;
  description: string;
  actionType: EdgeNotificationActionType;
  actionLabel: string | null;
  actionUrl: string | null;
  couponCode: string | null;
  expiresAt: string | null;
  read: boolean;
}

export interface EdgeNotificationAdminRow {
  id: string;
  internal_name: string;
  category: EdgeNotificationCategory;
  title: string;
  description: string;
  action_type: EdgeNotificationActionType;
  action_label: string | null;
  action_url: string | null;
  course_id: string | null;
  coupon_id: string | null;
  audience: EdgeNotificationAudience;
  priority: number;
  status: EdgeNotificationStatus;
  starts_at: string | null;
  expires_at: string | null;
  version: number;
  published_at: string | null;
  created_at: string;
  updated_at: string;
  coupon_code?: string | null;
  course_title?: string | null;
  course_slug?: string | null;
}

export interface EdgeNotificationAnalyticsSummary {
  activeCount: number;
  scheduledCount: number;
  totalImpressions: number;
  totalOpens: number;
  totalClicks: number;
  totalCouponCopies: number;
  ctrPercent: number;
  byCategory: Array<{ category: EdgeNotificationCategory; opens: number; clicks: number; copies: number }>;
  topNotifications: Array<{ id: string; title: string; category: EdgeNotificationCategory; opens: number; clicks: number; copies: number }>;
  dailyEngagement: Array<{ date: string; opens: number; clicks: number }>;
}

export const CATEGORY_LABELS: Record<EdgeNotificationCategory, string> = {
  offer: "EXCLUSIVE OFFER",
  course: "COURSE UPDATE",
  announcement: "ANNOUNCEMENT",
};

export const CATEGORY_DISPLAY_NAMES: Record<EdgeNotificationCategory, string> = {
  offer: "Offer",
  course: "Course",
  announcement: "Announcement",
};

export const AUDIENCE_LABELS: Record<EdgeNotificationAudience, string> = {
  all: "All visitors",
  signed_out: "Signed-out visitors",
  authenticated: "Authenticated learners",
  no_purchases: "Learners with no purchases",
  enrolled: "All enrolled learners",
  selected_courses: "Enrolled in selected course",
  completed_courses: "Completed selected course",
  coupon_eligible: "Eligible for linked coupon",
};
