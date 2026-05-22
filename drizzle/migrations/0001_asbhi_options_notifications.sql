CREATE TABLE `lead_countries` (
	`id` text PRIMARY KEY NOT NULL,
	`organization_id` text NOT NULL,
	`name` text NOT NULL,
	`is_active` integer DEFAULT true NOT NULL,
	`created_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	FOREIGN KEY (`organization_id`) REFERENCES `organizations`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `lead_countries_org_name_idx` ON `lead_countries` (`organization_id`,`name`);
--> statement-breakpoint
CREATE INDEX `lead_countries_org_idx` ON `lead_countries` (`organization_id`);
--> statement-breakpoint
CREATE TABLE `lead_intakes` (
	`id` text PRIMARY KEY NOT NULL,
	`organization_id` text NOT NULL,
	`name` text NOT NULL,
	`country_id` text,
	`is_active` integer DEFAULT true NOT NULL,
	`created_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	FOREIGN KEY (`organization_id`) REFERENCES `organizations`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`country_id`) REFERENCES `lead_countries`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE UNIQUE INDEX `lead_intakes_org_name_idx` ON `lead_intakes` (`organization_id`,`name`);
--> statement-breakpoint
CREATE INDEX `lead_intakes_org_idx` ON `lead_intakes` (`organization_id`);
--> statement-breakpoint
CREATE INDEX `lead_intakes_country_idx` ON `lead_intakes` (`country_id`);
--> statement-breakpoint
CREATE TABLE `student_notifications` (
	`id` text PRIMARY KEY NOT NULL,
	`organization_id` text NOT NULL,
	`lead_id` text NOT NULL,
	`stage_id` text,
	`type` text NOT NULL,
	`channel` text DEFAULT 'email' NOT NULL,
	`recipient_email` text NOT NULL,
	`subject` text NOT NULL,
	`body` text NOT NULL,
	`status` text DEFAULT 'queued' NOT NULL,
	`sent_at` integer,
	`created_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	FOREIGN KEY (`organization_id`) REFERENCES `organizations`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`lead_id`) REFERENCES `leads`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`stage_id`) REFERENCES `lead_stages`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE INDEX `student_notifications_org_status_idx` ON `student_notifications` (`organization_id`,`status`);
--> statement-breakpoint
CREATE INDEX `student_notifications_lead_idx` ON `student_notifications` (`lead_id`);
