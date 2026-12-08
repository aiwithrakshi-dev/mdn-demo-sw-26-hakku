CREATE TABLE `api_keys` (
	`id` int AUTO_INCREMENT NOT NULL,
	`org_id` int NOT NULL,
	`name` varchar(120) NOT NULL,
	`prefix` varchar(24) NOT NULL,
	`key_hash` varchar(128) NOT NULL,
	`scopes` json NOT NULL,
	`revoked_at` timestamp,
	`created_by` int NOT NULL,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `api_keys_id` PRIMARY KEY(`id`),
	CONSTRAINT `api_keys_key_hash_unique` UNIQUE(`key_hash`)
);
--> statement-breakpoint
CREATE TABLE `applicants` (
	`id` int AUTO_INCREMENT NOT NULL,
	`org_id` int,
	`display_name` varchar(180),
	`phone_ciphertext` text,
	`district` varchar(120),
	`language` enum('en','kn','hi') NOT NULL DEFAULT 'en',
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `applicants_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `applications` (
	`id` int AUTO_INCREMENT NOT NULL,
	`org_id` int,
	`applicant_id` int,
	`profile_id` int,
	`case_id` int,
	`scheme_id` int NOT NULL,
	`mode` enum('portal','office') NOT NULL DEFAULT 'portal',
	`submitted_on` timestamp,
	`ack_number` varchar(120),
	`status` enum('preparing','submitted','under_review','approved','rejected','benefit_received') NOT NULL DEFAULT 'preparing',
	`outcome` text,
	`benefit_received_inr` int,
	`notes` text,
	`updated_by` int,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `applications_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `audit_log` (
	`id` int AUTO_INCREMENT NOT NULL,
	`org_id` int,
	`actor_user_id` int,
	`action` varchar(120) NOT NULL,
	`target_type` varchar(80) NOT NULL,
	`target_id` varchar(80),
	`meta` json,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `audit_log_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `cases` (
	`id` int AUTO_INCREMENT NOT NULL,
	`org_id` int NOT NULL,
	`applicant_id` int NOT NULL,
	`profile_id` int,
	`agent_id` int NOT NULL,
	`status` enum('open','in_progress','submitted','closed') NOT NULL DEFAULT 'open',
	`notes` text,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `cases_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `consents` (
	`id` int AUTO_INCREMENT NOT NULL,
	`org_id` int NOT NULL,
	`applicant_id` int,
	`profile_id` int,
	`token_hash` varchar(128) NOT NULL,
	`public_token` varchar(64),
	`purpose` varchar(255) NOT NULL,
	`scope` json NOT NULL,
	`status` enum('pending','granted','declined','revoked','expired') NOT NULL DEFAULT 'pending',
	`channel` enum('web','whatsapp','assisted') NOT NULL DEFAULT 'web',
	`evidence` varchar(255),
	`granted_at` timestamp,
	`expires_at` timestamp NOT NULL,
	`revoked_at` timestamp,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `consents_id` PRIMARY KEY(`id`),
	CONSTRAINT `consents_token_hash_unique` UNIQUE(`token_hash`)
);
--> statement-breakpoint
CREATE TABLE `conversations` (
	`id` int AUTO_INCREMENT NOT NULL,
	`org_id` int,
	`phone_label` varchar(64) NOT NULL,
	`language` enum('en','kn','hi') NOT NULL DEFAULT 'kn',
	`public_session_id` int,
	`status` enum('active','stopped') NOT NULL DEFAULT 'active',
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `conversations_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `document_types` (
	`id` int AUTO_INCREMENT NOT NULL,
	`code` varchar(80) NOT NULL,
	`names` json NOT NULL,
	`where_to_get` json NOT NULL,
	`typical_validity` varchar(120) NOT NULL,
	`ocr_hints` json NOT NULL,
	CONSTRAINT `document_types_id` PRIMARY KEY(`id`),
	CONSTRAINT `document_types_code_unique` UNIQUE(`code`)
);
--> statement-breakpoint
CREATE TABLE `documents` (
	`id` int AUTO_INCREMENT NOT NULL,
	`applicant_id` int,
	`profile_id` int,
	`doc_type_code` varchar(80) NOT NULL,
	`file_path` varchar(512) NOT NULL,
	`check_result` json NOT NULL,
	`aadhaar_masked` boolean NOT NULL DEFAULT false,
	`uploaded_by` int,
	`delete_after` timestamp NOT NULL,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `documents_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `followups` (
	`id` int AUTO_INCREMENT NOT NULL,
	`org_id` int NOT NULL,
	`case_id` int NOT NULL,
	`application_id` int,
	`assignee_id` int NOT NULL,
	`title` varchar(255) NOT NULL,
	`due_at` timestamp NOT NULL,
	`done_at` timestamp,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `followups_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `invites` (
	`id` int AUTO_INCREMENT NOT NULL,
	`org_id` int NOT NULL,
	`email` varchar(320) NOT NULL,
	`role` enum('org_admin','field_agent','partner_analyst') NOT NULL,
	`token_hash` varchar(128) NOT NULL,
	`invited_by` int NOT NULL,
	`expires_at` timestamp NOT NULL,
	`used_at` timestamp,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `invites_id` PRIMARY KEY(`id`),
	CONSTRAINT `invites_token_hash_unique` UNIQUE(`token_hash`)
);
--> statement-breakpoint
CREATE TABLE `job_runs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`job_name` varchar(100) NOT NULL,
	`status` enum('running','completed','failed') NOT NULL,
	`summary` varchar(255),
	`started_at` timestamp NOT NULL DEFAULT (now()),
	`finished_at` timestamp,
	CONSTRAINT `job_runs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `matches` (
	`id` int AUTO_INCREMENT NOT NULL,
	`profile_id` int NOT NULL,
	`scheme_id` int NOT NULL,
	`scheme_version_id` int NOT NULL,
	`result` enum('likely_eligible','need_more_info','not_eligible') NOT NULL,
	`failed_clause` varchar(120),
	`missing_fields` json NOT NULL,
	`value_estimate_inr` int,
	`computed_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `matches_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `memberships` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`org_id` int NOT NULL,
	`role` enum('org_admin','field_agent','partner_analyst') NOT NULL,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `memberships_id` PRIMARY KEY(`id`),
	CONSTRAINT `memberships_user_org_uidx` UNIQUE(`user_id`,`org_id`)
);
--> statement-breakpoint
CREATE TABLE `messages` (
	`id` int AUTO_INCREMENT NOT NULL,
	`conversation_id` int NOT NULL,
	`direction` enum('in','out') NOT NULL,
	`kind` enum('text','voice','buttons','checklist') NOT NULL DEFAULT 'text',
	`body` text NOT NULL,
	`meta` json,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `messages_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `notifications` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`org_id` int,
	`title` varchar(200) NOT NULL,
	`body` text NOT NULL,
	`link` varchar(255),
	`read_at` timestamp,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `notifications_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `orgs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`slug` varchar(120) NOT NULL,
	`name` varchar(255) NOT NULL,
	`kind` enum('ngo','bank','csr','employer') NOT NULL,
	`district` varchar(120) NOT NULL,
	`plan` varchar(64) NOT NULL DEFAULT 'community',
	`is_demo` boolean NOT NULL DEFAULT false,
	`consent_texts` json NOT NULL,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `orgs_id` PRIMARY KEY(`id`),
	CONSTRAINT `orgs_slug_unique` UNIQUE(`slug`)
);
--> statement-breakpoint
CREATE TABLE `outbox` (
	`id` int AUTO_INCREMENT NOT NULL,
	`channel` enum('email','whatsapp') NOT NULL DEFAULT 'email',
	`recipient` varchar(320) NOT NULL,
	`subject` varchar(255) NOT NULL,
	`body` text NOT NULL,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `outbox_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `partner_requests` (
	`id` int AUTO_INCREMENT NOT NULL,
	`org_id` int NOT NULL,
	`consent_id` int NOT NULL,
	`applicant_ref` varchar(120) NOT NULL,
	`status` enum('pending_consent','ready','declined','revoked') NOT NULL DEFAULT 'pending_consent',
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `partner_requests_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `password_resets` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`token_hash` varchar(128) NOT NULL,
	`expires_at` timestamp NOT NULL,
	`used_at` timestamp,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `password_resets_id` PRIMARY KEY(`id`),
	CONSTRAINT `password_resets_token_hash_unique` UNIQUE(`token_hash`)
);
--> statement-breakpoint
CREATE TABLE `profiles` (
	`id` int AUTO_INCREMENT NOT NULL,
	`applicant_id` int,
	`public_session_id` int,
	`answers` json NOT NULL,
	`sensitive_ciphertext` text,
	`version` int NOT NULL DEFAULT 1,
	`rules_stale` boolean NOT NULL DEFAULT false,
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `profiles_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `result_links` (
	`id` int AUTO_INCREMENT NOT NULL,
	`token_hash` varchar(128) NOT NULL,
	`public_code` varchar(64),
	`profile_id` int NOT NULL,
	`expires_at` timestamp NOT NULL,
	`revoked_at` timestamp,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `result_links_id` PRIMARY KEY(`id`),
	CONSTRAINT `result_links_token_hash_unique` UNIQUE(`token_hash`)
);
--> statement-breakpoint
CREATE TABLE `scheme_sources` (
	`id` int AUTO_INCREMENT NOT NULL,
	`scheme_id` int NOT NULL,
	`url` varchar(512) NOT NULL,
	`title` varchar(255) NOT NULL,
	`kind` enum('scheme_page','notification','guideline') NOT NULL DEFAULT 'scheme_page',
	`checked_at` timestamp NOT NULL DEFAULT (now()),
	`excerpt` text NOT NULL,
	CONSTRAINT `scheme_sources_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `scheme_tests` (
	`id` int AUTO_INCREMENT NOT NULL,
	`scheme_id` int NOT NULL,
	`label` varchar(200) NOT NULL,
	`profile` json NOT NULL,
	`expected_result` enum('likely_eligible','need_more_info','not_eligible') NOT NULL,
	CONSTRAINT `scheme_tests_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `scheme_versions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`scheme_id` int NOT NULL,
	`version` int NOT NULL,
	`rule` json NOT NULL,
	`clauses` json NOT NULL,
	`exclusions` json NOT NULL,
	`prerequisites` json NOT NULL,
	`editor_id` int NOT NULL,
	`reviewer_id` int,
	`status` enum('draft','in_review','published','rejected') NOT NULL DEFAULT 'draft',
	`change_note` text NOT NULL,
	`published_at` timestamp,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `scheme_versions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `schemes` (
	`id` int AUTO_INCREMENT NOT NULL,
	`slug` varchar(140) NOT NULL,
	`names` json NOT NULL,
	`summary` json NOT NULL,
	`level` enum('central','karnataka') NOT NULL,
	`department` varchar(255) NOT NULL,
	`benefit_type` enum('cash','subsidy','loan','insurance','pension','scholarship','service') NOT NULL,
	`value_model` json NOT NULL,
	`how_to_apply` json NOT NULL,
	`documents` json NOT NULL,
	`deadlines` varchar(255),
	`status` enum('open','closed','paused') NOT NULL DEFAULT 'open',
	`current_version_id` int,
	`last_checked_at` timestamp NOT NULL DEFAULT (now()),
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `schemes_id` PRIMARY KEY(`id`),
	CONSTRAINT `schemes_slug_unique` UNIQUE(`slug`)
);
--> statement-breakpoint
CREATE TABLE `sessions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`token_hash` varchar(128) NOT NULL,
	`step_up_until` timestamp,
	`expires_at` timestamp NOT NULL,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `sessions_id` PRIMARY KEY(`id`),
	CONSTRAINT `sessions_token_hash_unique` UNIQUE(`token_hash`)
);
--> statement-breakpoint
CREATE TABLE `sessions_public` (
	`id` int AUTO_INCREMENT NOT NULL,
	`token_hash` varchar(128) NOT NULL,
	`language` enum('en','kn','hi') NOT NULL DEFAULT 'en',
	`channel` enum('web','whatsapp','assisted') NOT NULL DEFAULT 'web',
	`skipped_fields` json NOT NULL,
	`expires_at` timestamp NOT NULL,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `sessions_public_id` PRIMARY KEY(`id`),
	CONSTRAINT `sessions_public_token_hash_unique` UNIQUE(`token_hash`)
);
--> statement-breakpoint
CREATE TABLE `statements` (
	`id` int AUTO_INCREMENT NOT NULL,
	`org_id` int NOT NULL,
	`period` varchar(32) NOT NULL,
	`verified_count` int NOT NULL DEFAULT 0,
	`label` varchar(120) NOT NULL DEFAULT 'Usage statement: no payment collected',
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `statements_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `usage_events` (
	`id` int AUTO_INCREMENT NOT NULL,
	`org_id` int NOT NULL,
	`kind` varchar(64) NOT NULL,
	`ref_id` int,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `usage_events_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `users` (
	`id` int AUTO_INCREMENT NOT NULL,
	`email` varchar(320) NOT NULL,
	`name` varchar(200) NOT NULL,
	`password_hash` varchar(255) NOT NULL,
	`platform_role` enum('none','admin','content_editor','content_reviewer') NOT NULL DEFAULT 'none',
	`failed_logins` int NOT NULL DEFAULT 0,
	`locked_until` timestamp,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `users_id` PRIMARY KEY(`id`),
	CONSTRAINT `users_email_unique` UNIQUE(`email`)
);
--> statement-breakpoint
CREATE TABLE `verified_applications` (
	`id` int AUTO_INCREMENT NOT NULL,
	`org_id` int NOT NULL,
	`application_id` int NOT NULL,
	`verified_by` int NOT NULL,
	`documents_checked` boolean NOT NULL DEFAULT true,
	`verified_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `verified_applications_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `videos` (
	`id` int AUTO_INCREMENT NOT NULL,
	`slug` varchar(120) NOT NULL,
	`title` varchar(255) NOT NULL,
	`chapter_number` int,
	`duration_seconds` int NOT NULL,
	`mp4_url_1080` varchar(512) NOT NULL,
	`mp4_url_720` varchar(512),
	`webm_url` varchar(512),
	`poster_url` varchar(512) NOT NULL,
	`captions_url` varchar(512),
	`chapters_url` varchar(512),
	`transcript` text,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `videos_id` PRIMARY KEY(`id`),
	CONSTRAINT `videos_slug_unique` UNIQUE(`slug`)
);
--> statement-breakpoint
CREATE TABLE `webhook_deliveries` (
	`id` int AUTO_INCREMENT NOT NULL,
	`webhook_id` int NOT NULL,
	`event` varchar(64) NOT NULL,
	`payload` json NOT NULL,
	`status_code` int,
	`delivered_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `webhook_deliveries_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `webhooks_out` (
	`id` int AUTO_INCREMENT NOT NULL,
	`org_id` int NOT NULL,
	`url` varchar(512) NOT NULL,
	`secret_ciphertext` text NOT NULL,
	`events` json NOT NULL,
	`active` boolean NOT NULL DEFAULT true,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `webhooks_out_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE INDEX `ak_org_idx` ON `api_keys` (`org_id`);--> statement-breakpoint
CREATE INDEX `app_org_idx` ON `applicants` (`org_id`);--> statement-breakpoint
CREATE INDEX `apps_org_idx` ON `applications` (`org_id`);--> statement-breakpoint
CREATE INDEX `apps_case_idx` ON `applications` (`case_id`);--> statement-breakpoint
CREATE INDEX `audit_org_idx` ON `audit_log` (`org_id`);--> statement-breakpoint
CREATE INDEX `cases_org_idx` ON `cases` (`org_id`);--> statement-breakpoint
CREATE INDEX `cases_agent_idx` ON `cases` (`agent_id`);--> statement-breakpoint
CREATE INDEX `consents_org_idx` ON `consents` (`org_id`);--> statement-breakpoint
CREATE INDEX `conv_org_idx` ON `conversations` (`org_id`);--> statement-breakpoint
CREATE INDEX `docs_app_idx` ON `documents` (`applicant_id`);--> statement-breakpoint
CREATE INDEX `docs_prof_idx` ON `documents` (`profile_id`);--> statement-breakpoint
CREATE INDEX `fu_org_idx` ON `followups` (`org_id`);--> statement-breakpoint
CREATE INDEX `fu_assignee_idx` ON `followups` (`assignee_id`);--> statement-breakpoint
CREATE INDEX `matches_profile_idx` ON `matches` (`profile_id`);--> statement-breakpoint
CREATE INDEX `msg_conv_idx` ON `messages` (`conversation_id`);--> statement-breakpoint
CREATE INDEX `notif_user_idx` ON `notifications` (`user_id`);--> statement-breakpoint
CREATE INDEX `pr_org_idx` ON `partner_requests` (`org_id`);--> statement-breakpoint
CREATE INDEX `prof_app_idx` ON `profiles` (`applicant_id`);--> statement-breakpoint
CREATE INDEX `prof_sess_idx` ON `profiles` (`public_session_id`);--> statement-breakpoint
CREATE INDEX `ss_scheme_idx` ON `scheme_sources` (`scheme_id`);--> statement-breakpoint
CREATE INDEX `st_scheme_idx` ON `scheme_tests` (`scheme_id`);--> statement-breakpoint
CREATE INDEX `sv_scheme_idx` ON `scheme_versions` (`scheme_id`);--> statement-breakpoint
CREATE INDEX `sessions_user_idx` ON `sessions` (`user_id`);--> statement-breakpoint
CREATE INDEX `stmt_org_idx` ON `statements` (`org_id`);--> statement-breakpoint
CREATE INDEX `ue_org_idx` ON `usage_events` (`org_id`);--> statement-breakpoint
CREATE INDEX `va_org_idx` ON `verified_applications` (`org_id`);--> statement-breakpoint
CREATE INDEX `whd_wh_idx` ON `webhook_deliveries` (`webhook_id`);--> statement-breakpoint
CREATE INDEX `wh_org_idx` ON `webhooks_out` (`org_id`);