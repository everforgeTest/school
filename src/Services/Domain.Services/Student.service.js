const Tables = require('../../Constants/Tables');
const { SqliteDatabase } = require('../Common.Services/dbHandler').default;
const settings = require('../../settings.json').settings;
const { SharedService } = require('../Common.Services/SharedService');

class StudentService {
  constructor(message) {
    this._message = message;
    this._dbContext = new SqliteDatabase(settings.dbPath);
  }

  async createStudent() {
    const resObj = {};
    this._dbContext.open();
    try {
      const data = this._message.data || {};
      const student = {
        Name: data.name,
        Email: data.email,
        Age: data.age || null,
        Grade: data.grade || null,
        CreatedOn: SharedService.getCurrentTimestamp(),
        LastUpdatedOn: SharedService.getCurrentTimestamp(),
        ConcurrencyKey: SharedService.generateConcurrencyKey()
      };
      const result = await this._dbContext.insertValue(Tables.STUDENTS, student);
      resObj.success = { id: result.lastId };
    } catch (e) {
      resObj.error = { message: e.message };
    } finally {
      this._dbContext.close();
    }
    return resObj;
  }

  async getStudentById() {
    const resObj = {};
    this._dbContext.open();
    try {
      const id = this._message.data && this._message.data.id;
      const s = await this._dbContext.findById(Tables.STUDENTS, id);
      if (!s) {
        resObj.error = { message: 'Not found' };
      } else {
        resObj.success = s;
      }
    } catch (e) {
      resObj.error = { message: e.message };
    } finally {
      this._dbContext.close();
    }
    return resObj;
  }

  async getAllStudents() {
    const resObj = {};
    this._dbContext.open();
    try {
      const rows = await this._dbContext.getValues(Tables.STUDENTS, {});
      resObj.success = rows;
    } catch (e) {
      resObj.error = { message: e.message };
    } finally {
      this._dbContext.close();
    }
    return resObj;
  }

  async updateStudent() {
    const resObj = {};
    this._dbContext.open();
    try {
      const data = this._message.data || {};
      const id = data.id;
      const updates = {};
      if (data.name !== undefined) updates.Name = data.name;
      if (data.email !== undefined) updates.Email = data.email;
      if (data.age !== undefined) updates.Age = data.age;
      if (data.grade !== undefined) updates.Grade = data.grade;
      updates.LastUpdatedOn = SharedService.getCurrentTimestamp();
      const result = await this._dbContext.updateValue(Tables.STUDENTS, updates, { Id: id });
      resObj.success = { changes: result.changes };
    } catch (e) {
      resObj.error = { message: e.message };
    } finally {
      this._dbContext.close();
    }
    return resObj;
  }

  async deleteStudent() {
    const resObj = {};
    this._dbContext.open();
    try {
      const id = this._message.data && this._message.data.id;
      const result = await this._dbContext.deleteValues(Tables.STUDENTS, { Id: id });
      resObj.success = { changes: result.changes };
    } catch (e) {
      resObj.error = { message: e.message };
    } finally {
      this._dbContext.close();
    }
    return resObj;
  }
}

module.exports = { StudentService };
