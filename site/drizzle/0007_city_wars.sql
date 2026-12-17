CREATE TABLE `city_wars` (
	`id` text PRIMARY KEY NOT NULL,
	`week` integer NOT NULL,
	`team` integer NOT NULL,
	`bengaluru` integer DEFAULT 0 NOT NULL,
	`kolkata` integer DEFAULT 0 NOT NULL,
	`delhi` integer DEFAULT 0 NOT NULL,
	`points` integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE INDEX `city_wars_standings` ON `city_wars` (`week`,`team`,`points`);