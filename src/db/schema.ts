import { pgTable, serial, varchar, text, integer, boolean, timestamp, jsonb, real } from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  password: varchar('password', { length: 255 }).notNull(),
  role: varchar('role', { length: 50 }).notNull().default('client'),
  avatar: varchar('avatar', { length: 500 }),
  location: varchar('location', { length: 255 }),
  phone: varchar('phone', { length: 50 }),
  bio: text('bio'),
  verified: boolean('verified').default(false),
  twoFactorEnabled: boolean('two_factor_enabled').default(false),
  createdAt: timestamp('created_at').defaultNow(),
});

export const freelancerProfiles = pgTable('freelancer_profiles', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').notNull(),
  title: varchar('title', { length: 255 }),
  skills: jsonb('skills').default([]),
  hourlyRate: integer('hourly_rate').default(0),
  portfolio: jsonb('portfolio').default([]),
  certifications: jsonb('certifications').default([]),
  experience: jsonb('experience').default([]),
  availability: varchar('availability', { length: 50 }).default('available'),
  rating: real('rating').default(0),
  totalReviews: integer('total_reviews').default(0),
  completedJobs: integer('completed_jobs').default(0),
  totalEarnings: integer('total_earnings').default(0),
  verificationBadge: boolean('verification_badge').default(false),
  createdAt: timestamp('created_at').defaultNow(),
});

export const gigs = pgTable('gigs', {
  id: serial('id').primaryKey(),
  clientId: integer('client_id').notNull(),
  title: varchar('title', { length: 500 }).notNull(),
  description: text('description').notNull(),
  category: varchar('category', { length: 255 }),
  skills: jsonb('skills').default([]),
  budgetMin: integer('budget_min').default(0),
  budgetMax: integer('budget_max').default(0),
  location: varchar('location', { length: 255 }),
  duration: varchar('duration', { length: 100 }),
  milestones: jsonb('milestones').default([]),
  status: varchar('status', { length: 50 }).default('open'),
  assignedTo: integer('assigned_to'),
  progress: integer('progress').default(0),
  createdAt: timestamp('created_at').defaultNow(),
});

export const proposals = pgTable('proposals', {
  id: serial('id').primaryKey(),
  gigId: integer('gig_id').notNull(),
  freelancerId: integer('freelancer_id').notNull(),
  description: text('description').notNull(),
  bidAmount: integer('bid_amount').notNull(),
  estimatedDays: integer('estimated_days').notNull(),
  status: varchar('status', { length: 50 }).default('pending'),
  createdAt: timestamp('created_at').defaultNow(),
});

export const reviews = pgTable('reviews', {
  id: serial('id').primaryKey(),
  gigId: integer('gig_id').notNull(),
  reviewerId: integer('reviewer_id').notNull(),
  revieweeId: integer('reviewee_id').notNull(),
  rating: integer('rating').notNull(),
  comment: text('comment'),
  verified: boolean('verified').default(true),
  createdAt: timestamp('created_at').defaultNow(),
});

export const messages = pgTable('messages', {
  id: serial('id').primaryKey(),
  senderId: integer('sender_id').notNull(),
  receiverId: integer('receiver_id').notNull(),
  content: text('content').notNull(),
  read: boolean('read').default(false),
  createdAt: timestamp('created_at').defaultNow(),
});

export const payments = pgTable('payments', {
  id: serial('id').primaryKey(),
  gigId: integer('gig_id').notNull(),
  clientId: integer('client_id').notNull(),
  freelancerId: integer('freelancer_id').notNull(),
  amount: integer('amount').notNull(),
  status: varchar('status', { length: 50 }).default('pending'),
  type: varchar('type', { length: 50 }).default('milestone'),
  description: varchar('description', { length: 500 }),
  createdAt: timestamp('created_at').defaultNow(),
});

export const notifications = pgTable('notifications', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').notNull(),
  type: varchar('type', { length: 100 }),
  title: varchar('title', { length: 255 }),
  message: text('message'),
  read: boolean('read').default(false),
  link: varchar('link', { length: 500 }),
  createdAt: timestamp('created_at').defaultNow(),
});

export const disputes = pgTable('disputes', {
  id: serial('id').primaryKey(),
  gigId: integer('gig_id').notNull(),
  raisedById: integer('raised_by_id').notNull(),
  againstId: integer('against_id').notNull(),
  reason: text('reason').notNull(),
  status: varchar('status', { length: 50 }).default('open'),
  resolution: text('resolution'),
  evidence: jsonb('evidence').default([]),
  createdAt: timestamp('created_at').defaultNow(),
});

export const adminLogs = pgTable('admin_logs', {
  id: serial('id').primaryKey(),
  adminId: integer('admin_id').notNull(),
  action: varchar('action', { length: 255 }),
  details: text('details'),
  createdAt: timestamp('created_at').defaultNow(),
});

export const availabilitySlots = pgTable('availability_slots', {
  id: serial('id').primaryKey(),
  freelancerId: integer('freelancer_id').notNull(),
  dayOfWeek: integer('day_of_week'),
  startTime: varchar('start_time', { length: 10 }),
  endTime: varchar('end_time', { length: 10 }),
  booked: boolean('booked').default(false),
  bookedBy: integer('booked_by'),
  date: varchar('date', { length: 20 }),
  createdAt: timestamp('created_at').defaultNow(),
});
