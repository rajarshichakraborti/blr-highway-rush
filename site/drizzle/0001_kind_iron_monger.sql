CREATE TABLE `race_rooms` (
	`id` text PRIMARY KEY NOT NULL,
	`expires` integer NOT NULL,
	`setup` text NOT NULL,
	`start` integer DEFAULT 0 NOT NULL,
	`a_key` text NOT NULL,
	`b_key` text,
	`a` text NOT NULL,
	`b` text
);
--> statement-breakpoint
CREATE INDEX `race_room_expiry` ON `race_rooms` (`expires`);