const fs = require('fs');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();
const Tables = require('../Constants/Tables');
const settings = require('../settings.json').settings;
const { SharedService } = require('../Services/Common.Services/SharedService');

class DBInitializer {
  static _db = null;

  static async init() {
    if (!fs.existsSync(settings.dbPath)) {
      this._db = new sqlite3.Database(settings.dbPath);
      await this._runQuery('PRAGMA foreign_keys = ON');

      await this._runQuery(`CREATE TABLE IF NOT EXISTS ${Tables.CONTRACTVERSION} (
        Id INTEGER,
        Version FLOAT NOT NULL,
        Description TEXT,
        CreatedOn DATETIME DEFAULT CURRENT_TIMESTAMP,
        LastUpdatedOn DATETIME DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY("Id" AUTOINCREMENT)
      )`);

      await this._runQuery(`CREATE TABLE IF NOT EXISTS ${Tables.SQLSCRIPTMIGRATIONS} (
        Id INTEGER,
        Sprint TEXT NOT NULL,
        ScriptName TEXT NOT NULL,
        ExecutedTimestamp TEXT,
        ConcurrencyKey TEXT CHECK (ConcurrencyKey LIKE '0x%' AND length(ConcurrencyKey) = 18),
        PRIMARY KEY("Id" AUTOINCREMENT)
      )`);

      await this._runQuery(`CREATE TABLE IF NOT EXISTS ${Tables.ACTIVITYLOG} (
        Id INTEGER,
        ActivityType TEXT,
        User TEXT,
        Service TEXT,
        Action TEXT,
        Message TEXT,
        ExceptionMessage TEXT,
        TimeStamp TEXT,
        PRIMARY KEY("Id" AUTOINCREMENT)
      )`);

      await this._runQuery(`CREATE TABLE IF NOT EXISTS ${Tables.STUDENTS} (
        Id INTEGER,
        Name TEXT NOT NULL,
        Email TEXT UNIQUE,
        Age INTEGER,
        Grade TEXT,
        CreatedOn DATETIME DEFAULT CURRENT_TIMESTAMP,
        LastUpdatedOn DATETIME DEFAULT CURRENT_TIMESTAMP,
        ConcurrencyKey TEXT CHECK (ConcurrencyKey LIKE '0x%' AND length(ConcurrencyKey) = 18),
        PRIMARY KEY("Id" AUTOINCREMENT)
      )`);

      await this._runQuery(`CREATE TABLE IF NOT EXISTS ${Tables.COURSES} (
        Id INTEGER,
        Code TEXT UNIQUE,
        Title TEXT NOT NULL,
        Description TEXT,
        CreatedOn DATETIME DEFAULT CURRENT_TIMESTAMP,
        LastUpdatedOn DATETIME DEFAULT CURRENT_TIMESTAMP,
        ConcurrencyKey TEXT CHECK (ConcurrencyKey LIKE '0x%' AND length(ConcurrencyKey) = 18),
        PRIMARY KEY("Id" AUTOINCREMENT)
      )`);

      await this._runQuery(`CREATE TABLE IF NOT EXISTS ${Tables.ENROLLMENTS} (
        Id INTEGER,
        StudentId INTEGER,
        CourseId INTEGER,
        EnrolledOn DATETIME DEFAULT CURRENT_TIMESTAMP,
        Status TEXT DEFAULT 'Active',
        ConcurrencyKey TEXT CHECK (ConcurrencyKey LIKE '0x%' AND length(ConcurrencyKey) = 18),
        PRIMARY KEY("Id" AUTOINCREMENT),
        FOREIGN KEY(StudentId) REFERENCES ${Tables.STUDENTS}(Id) ON DELETE CASCADE,
        FOREIGN KEY(CourseId) REFERENCES ${Tables.COURSES}(Id) ON DELETE CASCADE
      )`);

      this._db.close();
    }

    if (fs.existsSync(settings.dbPath)) {
      this._db = new sqlite3.Database(settings.dbPath);
      const getLastExecutedSprintQuery = `SELECT Sprint FROM ${Tables.SQLSCRIPTMIGRATIONS} ORDER BY Sprint DESC LIMIT 1`;
      let rc = await this._getRecord(getLastExecutedSprintQuery);
      const lastExecutedSprint = rc ? rc.Sprint : 'Sprint_00';

      const scriptsDir = path.resolve(settings.dbScriptsFolderPath);
      if (fs.existsSync(scriptsDir)) {
        const scriptFolders = fs.readdirSync(scriptsDir).filter(f => f.startsWith('Sprint_') && f >= lastExecutedSprint).sort();
        for (const sprintFolder of scriptFolders) {
          const sprintFolderPath = path.join(scriptsDir, sprintFolder);
          const sqlFiles = fs.readdirSync(sprintFolderPath).filter(file => file.match(/^\d+_.+\.sql$/)).sort();
          for (const sqlFile of sqlFiles) {
            const rc2 = await this._getRecord(`SELECT * FROM ${Tables.SQLSCRIPTMIGRATIONS} WHERE Sprint = ? AND ScriptName = ?`, [sprintFolder, sqlFile]);
            if (!rc2) {
              const scriptPath = path.join(sprintFolderPath, sqlFile);
              const sqlScript = fs.readFileSync(scriptPath, 'utf8');
              const sqlStatements = sqlScript.split(';').map(s => s.split(/\?\
/).map(line => line.trim().startsWith('--') ? '' : line).join('\
')).filter(s => s.trim() !== '');
              for (const statement of sqlStatements) {
                try { await this._runQuery(statement); } catch (err) { console.error('[MIGRATION] Error:', err); }
              }
              await this._runQuery(`INSERT INTO ${Tables.SQLSCRIPTMIGRATIONS} (Sprint, ScriptName, ExecutedTimestamp, ConcurrencyKey) VALUES (?, ?, ?, ?)`, [sprintFolder, sqlFile, SharedService.getCurrentTimestamp(), '0x0000000000000000']);
            }
          }
        }
      }
      this._db.close();
    }
  }

  static _runQuery(query, params = null) {
    return new Promise((resolve, reject) => {
      this._db.run(query, params ? params : [], function (err) {
        if (err) {
          reject(err);
          return;
        }
        resolve({ lastId: this.lastID, changes: this.changes });
      });
    });
  }

  static _getRecord(query, params = []) {
    return new Promise((resolve, reject) => {
      this._db.get(query, params, (err, row) => {
        if (err) { reject(err); } else { resolve(row); }
      });
    });
  }
}

module.exports = { DBInitializer };
