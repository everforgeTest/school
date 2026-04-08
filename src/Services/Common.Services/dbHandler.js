const sqlite3 = require('sqlite3').verbose();

const DataTypes = {
  TEXT: 'TEXT',
  INTEGER: 'INTEGER',
  NULL: 'NULL'
};

class SqliteDatabase {
  constructor(dbFile) {
    this.dbFile = dbFile;
    this.openConnections = 0;
    this.db = null;
  }

  open() {
    if (this.openConnections <= 0) {
      this.db = new sqlite3.Database(this.dbFile);
      this.openConnections = 1;
    } else this.openConnections++;
  }

  close() {
    if (this.openConnections <= 1) {
      if (this.db) this.db.close();
      this.db = null;
      this.openConnections = 0;
    } else this.openConnections--;
  }

  runQuery(query, params = null) {
    return new Promise((resolve, reject) => {
      this.db.run(query, params ? params : [], function (err) {
        if (err) {
          reject(err);
          return;
        }
        resolve({ lastId: this.lastID, changes: this.changes });
      });
    });
  }

  runSelectQuery(query, params = []) {
    return new Promise((resolve, reject) => {
      this.db.all(query, params, (err, rows) => {
        if (err) {
          reject(err);
        } else {
          resolve(rows);
        }
      });
    });
  }

  async insertValue(tableName, value) {
    return await this.insertValues(tableName, [value]);
  }

  async insertValues(tableName, values) {
    if (values.length) {
      const columnNames = Object.keys(values[0]);
      let rowValueStr = '';
      let rowValues = [];
      for (const val of values) {
        rowValueStr += '(';
        for (const columnName of columnNames) {
          rowValueStr += '?,';
          rowValues.push(val[columnName] ?? null);
        }
        rowValueStr = rowValueStr.slice(0, -1) + '),';
      }
      rowValueStr = rowValueStr.slice(0, -1);
      const query = `INSERT INTO ${tableName}(${columnNames.join(', ')}) VALUES ${rowValueStr}`;
      return await this.runQuery(query, rowValues);
    }
  }

  async updateValue(tableName, value, filter = null) {
    const columnNames = Object.keys(value);
    let valueStr = '';
    let values = [];
    for (const columnName of columnNames) {
      valueStr += `${columnName} = ?,`;
      values.push(value[columnName] ?? null);
    }
    valueStr = valueStr.slice(0, -1);

    let filterStr = '1';
    if (filter) {
      const fcols = Object.keys(filter);
      filterStr = '';
      for (const columnName of fcols) {
        filterStr += `${columnName} = ? AND `;
        values.push(filter[columnName] ?? null);
      }
      filterStr = filterStr.slice(0, -5);
    }

    const query = `UPDATE ${tableName} SET ${valueStr} WHERE ${filterStr};`;
    return await this.runQuery(query, values);
  }

  async deleteValues(tableName, filter = null) {
    let values = [];
    let filterStr = '1';
    if (filter) {
      filterStr = '';
      const columnNames = Object.keys(filter);
      for (const columnName of columnNames) {
        filterStr += `${columnName} = ? AND `;
        values.push(filter[columnName] ?? null);
      }
      filterStr = filterStr.slice(0, -5);
    }
    const query = `DELETE FROM ${tableName} WHERE ${filterStr};`;
    return await this.runQuery(query, values);
  }

  async getValues(tableName, filter = null) {
    let values = [];
    let filterStr = '';
    if (filter && Object.keys(filter).length > 0) {
      filterStr = ' WHERE ';
      const cols = Object.keys(filter);
      for (const c of cols) {
        filterStr += `${c} = ? AND `;
        values.push(filter[c] ?? null);
      }
      filterStr = filterStr.slice(0, -5);
    }
    const query = `SELECT * FROM ${tableName}${filterStr};`;
    return await this.runSelectQuery(query, values);
  }

  async getLastRecord(tableName) {
    const rows = await this.runSelectQuery(`SELECT * FROM ${tableName} ORDER BY Id DESC LIMIT 1`);
    return rows && rows[0] ? rows[0] : undefined;
  }

  async findById(tableName, id) {
    const rows = await this.runSelectQuery(`SELECT * FROM ${tableName} WHERE Id = ?`, [id]);
    return rows && rows[0] ? rows[0] : undefined;
  }
}

module.exports = { default: { SqliteDatabase, DataTypes }, SqliteDatabase, DataTypes };
