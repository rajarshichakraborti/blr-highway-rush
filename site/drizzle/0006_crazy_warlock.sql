CREATE TABLE `road_stats` (
	`key` text PRIMARY KEY NOT NULL,
	`day` integer NOT NULL,
	`channel` text NOT NULL,
	`metric` text NOT NULL,
	`total` integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE INDEX `road_stats_day` ON `road_stats` (`day`);