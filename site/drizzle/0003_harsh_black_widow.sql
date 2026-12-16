CREATE TABLE `daily_times` (
	`id` text PRIMARY KEY NOT NULL,
	`day` text NOT NULL,
	`name` text NOT NULL,
	`time` integer NOT NULL,
	`posted` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `daily_ranking` ON `daily_times` (`day`,`time`,`posted`,`id`);