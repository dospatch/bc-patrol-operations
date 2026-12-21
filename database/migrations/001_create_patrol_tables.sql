-- BC Patrol Operations: isolated persistence schema
-- Safe to run on the existing BCGAMING MariaDB database.
-- Creates only bc_patrol_* tables; does not alter existing FiveM/BCGAMING tables.
-- Review and back up the database before execution.

CREATE TABLE IF NOT EXISTS bc_patrol_sessions (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  guild_id VARCHAR(20) NOT NULL,
  title VARCHAR(120) NOT NULL,
  details TEXT NULL,
  started_by VARCHAR(20) NOT NULL,
  started_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  ended_by VARCHAR(20) NULL,
  ended_at DATETIME NULL,
  summary TEXT NULL,
  status ENUM('active','ended') NOT NULL DEFAULT 'active',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_patrol_sessions_guild_status (guild_id, status),
  KEY idx_patrol_sessions_started_at (started_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS bc_patrol_units (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  guild_id VARCHAR(20) NOT NULL,
  user_id VARCHAR(20) NOT NULL,
  callsign VARCHAR(32) NOT NULL,
  department VARCHAR(64) NULL,
  status ENUM('10-8 Available','10-6 Busy','10-7 Out of service','10-23 On scene','Responding','Transporting') NOT NULL DEFAULT '10-8 Available',
  location VARCHAR(160) NULL,
  active_session_id BIGINT UNSIGNED NULL,
  updated_by VARCHAR(20) NOT NULL,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_patrol_unit_guild_callsign (guild_id, callsign),
  KEY idx_patrol_units_guild_status (guild_id, status),
  KEY idx_patrol_units_user (guild_id, user_id),
  KEY idx_patrol_units_session (active_session_id),
  CONSTRAINT fk_patrol_units_session FOREIGN KEY (active_session_id)
    REFERENCES bc_patrol_sessions(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS bc_patrol_priorities (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  guild_id VARCHAR(20) NOT NULL,
  title VARCHAR(160) NOT NULL,
  details TEXT NULL,
  status ENUM('active','hold','closed') NOT NULL DEFAULT 'active',
  priority_level ENUM('routine','important','urgent') NOT NULL DEFAULT 'important',
  assigned_callsign VARCHAR(32) NULL,
  created_by VARCHAR(20) NOT NULL,
  updated_by VARCHAR(20) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  closed_at DATETIME NULL,
  PRIMARY KEY (id),
  KEY idx_patrol_priorities_guild_status (guild_id, status),
  KEY idx_patrol_priorities_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS bc_patrol_attendance (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  session_id BIGINT UNSIGNED NOT NULL,
  guild_id VARCHAR(20) NOT NULL,
  user_id VARCHAR(20) NOT NULL,
  callsign VARCHAR(32) NULL,
  joined_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  left_at DATETIME NULL,
  recorded_by VARCHAR(20) NOT NULL,
  PRIMARY KEY (id),
  KEY idx_patrol_attendance_session (session_id),
  KEY idx_patrol_attendance_user (guild_id, user_id),
  CONSTRAINT fk_patrol_attendance_session FOREIGN KEY (session_id)
    REFERENCES bc_patrol_sessions(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS bc_patrol_audit_logs (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  guild_id VARCHAR(20) NOT NULL,
  actor_user_id VARCHAR(20) NOT NULL,
  action VARCHAR(64) NOT NULL,
  target_type VARCHAR(32) NOT NULL,
  target_id VARCHAR(32) NULL,
  details TEXT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_patrol_audit_guild_created (guild_id, created_at),
  KEY idx_patrol_audit_target (target_type, target_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
